// src/app/actions/checkout.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminUser, ADMIN_RESTRICTION_MESSAGE } from '@/lib/auth-roles';
import type { CartItem } from '@/stores/cart-store';
import type { OrderItemInsert } from '@/types/database';

/** Validate cart items against stock */
export async function validateCart(items: CartItem[]) {
  try {
    const supabase = await createClient();
    const variantIds = items.map((i) => i.variantId);
    const { data: variants, error } = await (supabase
      .from('product_variants') as any)
      .select('id, stock_quantity')
      .in('id', variantIds);
    if (error) throw error;
    const stockMap = new Map<string, number>(variants?.map((v: any) => [v.id, v.stock_quantity]));
    for (const item of items) {
      const stock = stockMap.get(item.variantId) ?? 0;
      if (stock < item.quantity) {
        return { valid: false, message: `Insufficient stock for ${item.title} (${item.size})` };
      }
    }
    return { valid: true };
  } catch (e: any) {
    console.error('validateCart error:', e);
    return { valid: false, error: e.message };
  }
}

/** Calculate shipping using Biteship API */
export async function calculateShipping({ origin, destination, weight }: { origin: string; destination: string; weight: number }) {
  try {
    const response = await fetch('https://api.biteship.com/v1/rates/couriers', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.BITESHIP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        origin_postal_code: origin,
        destination_postal_code: destination,
        items: [{ name: 'Shirts', weight }],
        couriers: 'jne,jnt,sicepat',
      }),
    });
    if (!response.ok) throw new Error(`Biteship HTTP ${response.status}`);
    const data = await response.json();
    return { options: data.pricing ?? [] };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    console.error('calculateShipping error:', msg);
    return { error: msg };
  }
}

const isValidUuid = (val?: string | null): boolean => {
  if (!val || typeof val !== 'string') return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val);
};

const extractErrorMessage = (e: any): string => {
  if (!e) return 'Unknown error';
  if (typeof e === 'string') return e;
  if (e.message) return e.message;
  if (e.details) return e.details;
  if (e.error_description) return e.error_description;
  try {
    return JSON.stringify(e);
  } catch {
    return String(e);
  }
};

/** Create order and reserve stock */
export async function createOrder({
  userId,
  items,
  shippingInfo,
  paymentMethod,
  status,
}: {
  userId?: string | null;
  items: CartItem[];
  shippingInfo: {
    courier: string;
    service: string;
    cost: number;
  };
  paymentMethod?: string;
  status?: 'PENDING_PAYMENT' | 'PAID';
}) {
  try {
    const supabase = await createClient();

    // Verify user & check admin restriction: Admin accounts CANNOT make purchase transactions
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    const adminClient = createAdminClient();

    // Determine target user id
    const candidateId = authUser?.id || (isValidUuid(userId) ? userId : null);
    const finalUserId = isValidUuid(candidateId) ? candidateId : null;

    let profile: any = null;
    if (finalUserId) {
      try {
        const { data } = await (adminClient.from('profiles') as any)
          .select('*')
          .eq('id', finalUserId)
          .maybeSingle();
        profile = data;

        // Auto-create profile if missing (prevents foreign key constraint failure on orders.user_id)
        if (!profile) {
          const newProfile = {
            id: finalUserId,
            full_name: authUser?.user_metadata?.full_name || authUser?.email?.split('@')[0] || 'Customer',
            role: 'customer',
          };
          await (adminClient.from('profiles') as any).upsert(newProfile);
          profile = newProfile;
        }
      } catch (err) {
        console.warn('Profile check/upsert warning:', err);
      }
    }

    const isAdmin = isAdminUser({
      role: profile?.role,
      email: authUser?.email,
      app_metadata: (authUser as any)?.app_metadata,
      user_metadata: (authUser as any)?.user_metadata,
    });

    if (isAdmin) {
      return {
        error: ADMIN_RESTRICTION_MESSAGE,
      };
    }

    const subtotal = items.reduce((sum, it) => sum + (Number(it.price) || 0) * (Number(it.quantity) || 1), 0);
    const shippingCost = Number(shippingInfo.cost) || 0;
    const totalAmount = subtotal + shippingCost;

    // Generate readable unique order number: SSK-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randStr = Math.floor(1000 + Math.random() * 9000).toString();
    const orderNumber = `SSK-${dateStr}-${randStr}`;

    // Determine initial status: if payment method is instant / demo pay or explicit status is PAID, set PAID
    const orderStatus: 'PENDING_PAYMENT' | 'PAID' =
      status === 'PAID' ||
      paymentMethod?.toLowerCase().includes('lunas') ||
      paymentMethod?.toLowerCase().includes('instant')
        ? 'PAID'
        : 'PENDING_PAYMENT';

    // 1. Insert order row
    const { data: order, error: orderErr } = await (adminClient
      .from('orders') as any)
      .insert({
        user_id: finalUserId,
        order_number: orderNumber,
        total_amount: totalAmount,
        shipping_cost: shippingCost,
        shipping_courier: shippingInfo.courier,
        shipping_service: shippingInfo.service,
        status: orderStatus,
        payment_token: paymentMethod || 'QRIS',
        expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      })
      .select('*')
      .single();

    if (orderErr) {
      console.error('Order insert error:', orderErr);
      throw orderErr;
    }

    // 2. Resolve variants and insert order items
    const validSizes = ['S', 'M', 'L', 'XL', 'XXL'];
    const orderItemsToInsert: any[] = [];
    const stockUpdates: { variantId: string; quantity: number }[] = [];

    for (const it of items) {
      let resolvedVariantId: string | null = null;

      // Check if provided variantId is a valid UUID and exists in DB
      if (isValidUuid(it.variantId)) {
        const { data: v } = await (adminClient.from('product_variants') as any)
          .select('id, stock_quantity')
          .eq('id', it.variantId)
          .maybeSingle();
        if (v) {
          resolvedVariantId = v.id;
        }
      }

      // If not resolved, find variant by productId and size
      if (!resolvedVariantId && isValidUuid(it.productId)) {
        const reqSize = (it.size || 'L').toUpperCase().trim();
        const { data: vBySize } = await (adminClient.from('product_variants') as any)
          .select('id, stock_quantity')
          .eq('product_id', it.productId)
          .eq('size', reqSize)
          .maybeSingle();

        if (vBySize) {
          resolvedVariantId = vBySize.id;
        } else {
          // Fallback to any variant of this product
          const { data: anyV } = await (adminClient.from('product_variants') as any)
            .select('id, stock_quantity')
            .eq('product_id', it.productId)
            .limit(1)
            .maybeSingle();
          if (anyV) {
            resolvedVariantId = anyV.id;
          }
        }
      }

      const upperSize = (it.size || 'L').toUpperCase().trim();
      const productSize = validSizes.includes(upperSize) ? upperSize : 'L';

      orderItemsToInsert.push({
        order_id: order.id,
        variant_id: resolvedVariantId,
        product_title: it.title || 'Vintage Band Tee',
        product_size: productSize,
        price_at_purchase: it.price,
        quantity: it.quantity,
      });

      if (resolvedVariantId) {
        stockUpdates.push({ variantId: resolvedVariantId, quantity: it.quantity });
      }
    }

    const { error: itemsErr } = await (adminClient.from('order_items') as any).insert(orderItemsToInsert);
    if (itemsErr) {
      console.error('OrderItems insert error:', itemsErr);
      throw itemsErr;
    }

    // 3. Reserve stock: read-then-decrement each resolved variant
    for (const update of stockUpdates) {
      try {
        const { data: variant } = await (adminClient.from('product_variants') as any)
          .select('stock_quantity')
          .eq('id', update.variantId)
          .single();
        if (variant) {
          await (adminClient.from('product_variants') as any)
            .update({ stock_quantity: Math.max(0, variant.stock_quantity - update.quantity) })
            .eq('id', update.variantId);
        }
      } catch (stockErr) {
        console.warn('Stock decrement warning:', stockErr);
      }
    }

    return { order };
  } catch (e: any) {
    const msg = extractErrorMessage(e);
    console.error('createOrder error:', msg);
    return { error: msg };
  }
}

/** Release reserved stock (on payment expiry / cancellation) */
export async function releaseStockReservation(orderId: string) {
  try {
    const adminClient = createAdminClient();

    const { data: orderItems, error } = await (adminClient
      .from('order_items') as any)
      .select('variant_id, quantity')
      .eq('order_id', orderId);
    if (error) throw error;

    for (const item of orderItems ?? []) {
      if (!item.variant_id) continue;
      const { data: variant } = await (adminClient
        .from('product_variants') as any)
        .select('stock_quantity')
        .eq('id', item.variant_id)
        .single();
      if (variant) {
        await (adminClient.from('product_variants') as any)
          .update({ stock_quantity: variant.stock_quantity + item.quantity })
          .eq('id', item.variant_id);
      }
    }

    await (adminClient.from('orders') as any)
      .update({ status: 'CANCELLED' })
      .eq('id', orderId);

    return { success: true };
  } catch (e: any) {
    const msg = extractErrorMessage(e);
    console.error('releaseStockReservation error:', msg);
    return { error: msg };
  }
}

/** Get Midtrans Snap token */
export async function getMidtransToken({ orderId, amount }: { orderId: string; amount: number }) {
  try {
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey || serverKey.includes('your-midtrans') || serverKey.trim() === '') {
      // In development or when keys are placeholders, return demo flag so client finishes checkout seamlessly
      return { token: null, demo: true };
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (
      isAdminUser({
        email: user?.email,
        app_metadata: (user as any)?.app_metadata,
        user_metadata: (user as any)?.user_metadata,
      })
    ) {
      return { error: ADMIN_RESTRICTION_MESSAGE };
    }

    const payload = {
      transaction_details: {
        order_id: orderId,
        gross_amount: amount,
      },
    };
    const response = await fetch('https://app.sandbox.midtrans.com/snap/v1/transactions', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      console.warn(`Midtrans error ${response.status}: fallback to demo flow.`);
      return { token: null, demo: true };
    }
    const data = await response.json();
    return { token: data.token };
  } catch (e: any) {
    console.warn('getMidtransToken fallback:', extractErrorMessage(e));
    return { token: null, demo: true };
  }
}

/** Update order payment status to PAID */
export async function markOrderPaid(orderId: string) {
  try {
    const adminClient = createAdminClient();
    const { data, error } = await (adminClient.from('orders') as any)
      .update({ status: 'PAID' })
      .eq('id', orderId)
      .select('*')
      .single();

    if (error) throw error;
    return { success: true, order: data };
  } catch (e: any) {
    const msg = extractErrorMessage(e);
    console.error('markOrderPaid error:', msg);
    return { error: msg };
  }
}

/** Fetch customer's order history with full merchandise details */
export async function getCustomerOrders() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { orders: [], error: 'Belum masuk ke akun.' };
    }

    const adminClient = createAdminClient();
    const { data, error } = await (adminClient.from('orders') as any)
      .select(`
        *,
        order_items (
          id,
          product_title,
          product_size,
          price_at_purchase,
          quantity,
          variant_id,
          product_variants (
            id,
            products (
              id,
              slug,
              title,
              product_images (
                image_url,
                is_primary
              )
            )
          )
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { orders: data || [] };
  } catch (e: any) {
    const msg = extractErrorMessage(e);
    console.error('getCustomerOrders error:', msg);
    return { orders: [], error: msg };
  }
}

