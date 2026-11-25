'use client';

import React, { useState } from 'react';
import { useCartStore } from '@/stores/cart-store';
import { useAuthStore } from '@/stores/auth-store';
import { formatIDR } from '@/lib/utils';
import { ShieldCheck, ArrowRight, AlertCircle, ShoppingBag } from 'lucide-react';
import type { AddressData } from './AddressForm';
import type { CourierOption } from './ShippingOptions';
import type { PaymentMethodOption } from './PaymentOptions';
import { createOrder, getMidtransToken, markOrderPaid } from '@/app/actions/checkout';
import { createClient } from '@/lib/supabase/client';

interface OrderSummaryProps {
  items?: any[];
  address?: AddressData;
  courier?: CourierOption;
  paymentMethod?: PaymentMethodOption;
}

export default function OrderSummary({ items: propItems, address, courier, paymentMethod }: OrderSummaryProps) {
  const cartItems = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const subtotal = useCartStore((state) => state.getTotalPrice());
  const user = useAuthStore((state) => state.user);

  const shippingCost = courier?.price ?? 20000;
  const courierLabel = courier ? `${courier.courier} ${courier.service}` : 'JNE REG';
  const paymentLabel = paymentMethod?.name || 'QRIS';
  const total = subtotal + shippingCost;

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePay = async () => {
    setErrorMsg(null);

    // 1. Validate Cart
    if (cartItems.length === 0) {
      setErrorMsg('Your crate is still empty. Please add items from the store catalog.');
      return;
    }

    // 2. Validate Address
    if (
      !address?.receiverName?.trim() ||
      !address?.phone?.trim() ||
      !address?.street?.trim() ||
      (!address?.provinceName && !address?.provinceId) ||
      (!address?.cityName && !address?.cityId)
    ) {
      setErrorMsg('Please complete the Shipping Address form (Recipient Name, Phone Number, Full Address, Province, and City) before continuing.');
      return;
    }

    setLoading(true);

    try {
      // 3. Register Order in Database with chosen payment method
      const orderRes = await createOrder({
        userId: user?.id || null,
        items: cartItems,
        shippingInfo: {
          courier: courier?.courier || 'JNE',
          service: courier?.service || 'REG',
          cost: shippingCost,
        },
        paymentMethod: paymentLabel,
        status: paymentMethod?.category === 'instant' ? 'PAID' : 'PENDING_PAYMENT',
      });

      if (orderRes.error || !orderRes.order) {
        throw new Error(orderRes.error || 'Failed to create order reservation.');
      }

      const orderId = orderRes.order.id;

      // 4. Save address to Supabase if checked and user is logged in
      if (user && address?.saveAddress) {
        try {
          const supabase = createClient();
          await (supabase.from('addresses') as any).upsert({
            user_id: user.id,
            receiver_name: address.receiverName,
            phone: address.phone,
            street: address.street,
            province_name: address.provinceName || address.provinceId,
            city_name: address.cityName || address.cityId,
            subdistrict_name: address.subdistrictName || address.subdistrictId,
            postal_code: address.postalCode || '12110',
            is_primary: true,
          });
        } catch (err) {
          console.warn('Address save err:', err);
        }
      }

      // 5. Try Midtrans Snap if token available
      const snapRes = await getMidtransToken({
        orderId,
        amount: total,
      });

      if (snapRes.token && typeof window !== 'undefined' && (window as any).snap) {
        (window as any).snap.pay(snapRes.token, {
          onSuccess: async function () {
            await markOrderPaid(orderId);
            clearCart();
            window.location.href = `/account/orders/${orderId}?status=success`;
          },
          onPending: function () {
            clearCart();
            window.location.href = `/account/orders/${orderId}?status=pending`;
          },
          onError: function (err: any) {
            console.error('Payment error:', err);
            setErrorMsg('Payment failed or was cancelled.');
            setLoading(false);
          },
          onClose: function () {
            clearCart();
            window.location.href = `/account/orders/${orderId}?status=pending`;
          },
        });
      } else {
        // Fallback demo/instant mode: mark order as PAID so it appears in "My Orders" as paid order
        await markOrderPaid(orderId);
        clearCart();
        window.location.href = `/account/orders/${orderId}?status=success`;
      }
    } catch (err: any) {
      console.error('handlePay error:', err);
      setErrorMsg(err?.message || 'An error occurred while processing your order.');
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#0e0e0e]/90 border border-[#D97706]/30 backdrop-blur-xl p-6 sm:p-7 space-y-6 rounded-xl shadow-[0_15px_40px_rgba(0,0,0,0.8)] sticky top-24 relative overflow-hidden analog-noise">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <h2 className="font-[family-name:var(--font-playfair)] text-xl font-bold text-[#F4EBD9]">
          Order Summary
        </h2>
        <span className="text-xs font-mono text-[#D97706] font-bold">
          {cartItems.length} {cartItems.length === 1 ? 'Item' : 'Items'}
        </span>
      </div>

      {/* Cart Items List */}
      <div className="space-y-3.5 max-h-60 overflow-y-auto divide-y divide-white/[0.06] pr-2">
        {cartItems.length === 0 ? (
          <div className="text-center py-6 text-xs font-mono text-[#F4EBD9]/40 flex flex-col items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-[#D97706]/40" />
            <span>Your crate is empty</span>
          </div>
        ) : (
          cartItems.map((item) => (
            <div key={item.variantId} className="flex justify-between items-center pt-3 text-xs">
              <div className="space-y-0.5 max-w-[70%]">
                <p className="font-bold text-[#F4EBD9] truncate">{item.title}</p>
                <p className="text-[#F4EBD9]/50 font-mono text-[11px]">
                  Size: {item.size} &times; {item.quantity}
                </p>
              </div>
              <span className="font-mono text-[#D97706] font-bold">
                {formatIDR(item.price * item.quantity)}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Calculation breakdown */}
      <div className="border-t border-white/[0.08] pt-4 space-y-2.5 text-xs font-mono">
        <div className="flex justify-between text-[#F4EBD9]/70">
          <span>Items Subtotal</span>
          <span>{formatIDR(subtotal)}</span>
        </div>
        <div className="flex justify-between text-[#F4EBD9]/70">
          <span>Shipping Fee ({courierLabel})</span>
          <span>{formatIDR(shippingCost)}</span>
        </div>
        <div className="flex justify-between text-[#F4EBD9]/70">
          <span>Payment Method</span>
          <span className="text-[#D97706] font-bold text-right truncate max-w-[180px]">{paymentLabel}</span>
        </div>
        <div className="flex justify-between text-sm font-bold text-[#F4EBD9] pt-2 border-t border-white/[0.08]">
          <span className="uppercase tracking-wider">Total Payment</span>
          <span className="text-[#D97706] font-mono text-base">{formatIDR(total)}</span>
        </div>
      </div>

      {/* Error message */}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-xs font-mono text-red-300 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Action Button */}
      <button
        onClick={handlePay}
        disabled={loading || cartItems.length === 0}
        className="w-full h-12 bg-[#D97706] hover:bg-[#F4EBD9] text-[#121212] font-black uppercase tracking-[0.2em] text-xs rounded-lg transition-all duration-300 shadow-[0_0_20px_rgba(217,119,6,0.3)] hover:shadow-[0_0_30px_rgba(244,235,217,0.4)] flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer active:scale-[0.99]"
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-[#121212] border-t-transparent rounded-full animate-spin" />
        ) : (
          <span className="flex items-center gap-2">
            <span>Pay Now ({paymentMethod?.provider || 'QRIS'})</span>
            <ArrowRight className="h-4 w-4" />
          </span>
        )}
      </button>

      <div className="flex items-center justify-center gap-2 text-[10px] text-[#F4EBD9]/50 font-mono pt-1">
        <ShieldCheck className="h-3.5 w-3.5 text-[#D97706]" />
        <span>Secure 256-Bit SSL Encrypted Payment</span>
      </div>
    </div>
  );
}
