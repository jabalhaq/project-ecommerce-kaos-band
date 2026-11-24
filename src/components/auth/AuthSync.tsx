'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import { isAdminUser } from '@/lib/auth-roles';

export default function AuthSync() {
  const { setUser, clearUser } = useAuthStore();

  useEffect(() => {
    const supabase = createClient();

    // 1. Validate active session on initial mount
    supabase.auth.getUser().then(async ({ data: { user }, error }) => {
      if (error || !user) {
        // If Supabase has no active session, clear any stale state from localStorage
        clearUser();
        return;
      }

      // Valid session -> sync profile and role
      try {
        const { data: profile } = await (supabase.from('profiles') as any)
          .select('*')
          .eq('id', user.id)
          .single();

        const isAdmin = isAdminUser({
          role: profile?.role,
          email: user.email,
          app_metadata: (user as any)?.app_metadata,
          user_metadata: (user as any)?.user_metadata,
        });

        setUser({
          id: user.id,
          email: user.email,
          role: isAdmin ? 'admin' : 'customer',
          full_name: profile?.full_name || (isAdmin ? 'Admin Station' : 'Collector'),
          phone: profile?.phone ?? null,
          avatar_url: profile?.avatar_url ?? null,
          created_at: profile?.created_at || new Date().toISOString(),
          updated_at: profile?.updated_at || new Date().toISOString(),
        } as any);
      } catch (err) {
        console.warn('AuthSync profile sync err:', err);
      }
    });

    // 2. Listen to real-time auth changes (Sign In, Sign Out, Token Refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session?.user) {
        clearUser();
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        const authUser = session.user;
        try {
          const { data: profile } = await (supabase.from('profiles') as any)
            .select('*')
            .eq('id', authUser.id)
            .single();

          const isAdmin = isAdminUser({
            role: profile?.role,
            email: authUser.email,
            app_metadata: (authUser as any)?.app_metadata,
            user_metadata: (authUser as any)?.user_metadata,
          });

          setUser({
            id: authUser.id,
            email: authUser.email,
            role: isAdmin ? 'admin' : 'customer',
            full_name: profile?.full_name || (isAdmin ? 'Admin Station' : 'Collector'),
            phone: profile?.phone ?? null,
            avatar_url: profile?.avatar_url ?? null,
            created_at: profile?.created_at || new Date().toISOString(),
            updated_at: profile?.updated_at || new Date().toISOString(),
          } as any);
        } catch (err) {
          console.warn('AuthSync onAuthStateChange profile err:', err);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [setUser, clearUser]);

  return null;
}
