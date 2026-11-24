// src/lib/auth-roles.ts

export const ADMIN_RESTRICTION_MESSAGE =
  'Akun admin tidak dapat melakukan transaksi.';

export const ADMIN_REGISTRATION_RESTRICTION =
  'Email ini khusus admin toko. Silakan gunakan email lain untuk mendaftar sebagai customer.';

/**
 * Checks whether an email belongs to an administrator.
 * Admin emails either end with @salahskena.id or contain 'admin'.
 */
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.toLowerCase().trim();
  return normalized.includes('admin') || normalized.endsWith('@salahskena.id');
}

/**
 * Checks whether a user object has administrator privileges.
 */
export function isAdminUser(user?: {
  role?: string | null;
  email?: string | null;
  app_metadata?: any;
  user_metadata?: any;
} | null): boolean {
  if (!user) return false;

  const role = user.role || user.app_metadata?.role || user.user_metadata?.role;
  if (role === 'admin') return true;

  return isAdminEmail(user.email);
}
