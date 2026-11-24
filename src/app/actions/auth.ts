// src/app/actions/auth.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminEmail, ADMIN_REGISTRATION_RESTRICTION } from '@/lib/auth-roles';
import type { User } from '@/types/database';

export async function signInWithEmail(email: string, password: string) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    // Optionally fetch user profile
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user?.id).single();
    return { user: profile as User | null };
  } catch (e: any) {
    console.error('signInWithEmail error:', e);
    return { error: e.message };
  }
}

export async function signUpWithEmail(email: string, password: string, name?: string) {
  try {
    // 1. Prevent admin email from registering as customer
    if (isAdminEmail(email)) {
      return { error: ADMIN_REGISTRATION_RESTRICTION };
    }

    const adminClient = createAdminClient();

    // 2. Create user with email_confirm: true via Supabase Admin API
    // Bypasses the default SMTP rate limit completely by avoiding outgoing verification emails
    const { data, error } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: name || 'Collector',
        role: 'customer',
      },
    });

    if (error) {
      const msg = error.message?.toLowerCase() || '';
      if (
        msg.includes('already registered') ||
        msg.includes('already been registered') ||
        msg.includes('already exists')
      ) {
        // Check if existing user needs auto-confirmation
        const { data: listData } = await adminClient.auth.admin.listUsers();
        const existing = listData?.users?.find(
          (u) => u.email?.toLowerCase() === email.toLowerCase()
        );

        if (existing) {
          // If the account was previously unconfirmed, confirm and update now
          if (!existing.email_confirmed_at) {
            await adminClient.auth.admin.updateUserById(existing.id, {
              email_confirm: true,
              password,
              user_metadata: {
                full_name: name || existing.user_metadata?.full_name || 'Collector',
                role: 'customer',
              },
            });
            return { user: existing, success: true, updated: true };
          }
        }

        return {
          error: 'Email ini sudah terdaftar sebagai akun kolektor. Silakan masuk menggunakan tab Masuk (Sign In).',
          isAlreadyRegistered: true,
        };
      }
      return { error: error.message };
    }

    // 3. Upsert profile row to guarantee role and full name are present
    if (data.user) {
      await (adminClient.from('profiles') as any).upsert({
        id: data.user.id,
        full_name: name || 'Collector',
        role: 'customer',
        updated_at: new Date().toISOString(),
      });
    }

    return { user: data.user, success: true };
  } catch (e: any) {
    console.error('signUpWithEmail error:', e);
    return { error: e.message };
  }
}

export const registerCustomer = signUpWithEmail;

export async function signOut() {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true };
  } catch (e: any) {
    console.error('signOut error:', e);
    return { error: e.message };
  }
}

export async function signInWithGoogle() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
    if (error) throw error;
    return { url: data.url };
  } catch (e: any) {
    console.error('signInWithGoogle error:', e);
    return { error: e.message };
  }
}
