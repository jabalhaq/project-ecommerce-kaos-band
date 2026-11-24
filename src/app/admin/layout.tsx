import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminUser } from '@/lib/auth-roles';
import AdminCmsShell from '@/components/admin/AdminCmsShell';

export const metadata = {
  title: 'SALAH SKENA // CMS Station',
  description: 'Executive catalog and order fulfillment control station.',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/#auth');
  }

  let profile: any = null;
  try {
    const adminClient = createAdminClient();
    const { data } = await adminClient
      .from('profiles')
      .select('role, full_name')
      .eq('id', user.id)
      .single();
    profile = data;
  } catch (err) {
    console.warn('AdminLayout: could not fetch profile via admin client', err);
  }

  const isAdmin = isAdminUser({
    role: profile?.role,
    email: user.email,
    app_metadata: (user as any)?.app_metadata,
    user_metadata: (user as any)?.user_metadata,
  });

  if (!isAdmin) {
    redirect('/');
  }

  return <AdminCmsShell>{children}</AdminCmsShell>;
}
