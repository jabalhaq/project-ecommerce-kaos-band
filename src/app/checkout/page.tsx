import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminUser } from '@/lib/auth-roles';
import CheckoutContainer from '@/components/checkout/CheckoutContainer';
import AdminCheckoutBlocked from '@/components/checkout/AdminCheckoutBlocked';

export const metadata = {
  title: 'Checkout | SALAH SKENA',
  description: 'Complete your purchase with secure payment.',
};

async function CheckoutContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login?redirectTo=%2Fcheckout');
  }

  // Check if current user is an Administrator: Admins cannot make transactions
  let profile: any = null;
  try {
    const adminClient = createAdminClient();
    const { data } = await (adminClient.from('profiles') as any)
      .select('role, full_name')
      .eq('id', user.id)
      .single();
    profile = data;
  } catch (err) {
    console.warn('Checkout profile fetch err:', err);
  }

  const isAdmin = isAdminUser({
    role: profile?.role,
    email: user.email,
    app_metadata: (user as any)?.app_metadata,
    user_metadata: (user as any)?.user_metadata,
  });

  if (isAdmin) {
    return <AdminCheckoutBlocked email={user.email || 'admin@salahskena.id'} />;
  }

  const { data: cart } = await (supabase.from('carts') as any).select('*, products(*)').eq('user_id', user.id);
  const items = cart ?? [];

  return <CheckoutContainer items={items} />;
}

export default function CheckoutPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-12 space-y-12">
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl text-[#F4EBD9] text-center">
        Checkout
      </h1>
      <Suspense fallback={<div className="text-[#F4EBD9]/60 font-mono text-center py-12">Loading checkout...</div>}>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}
