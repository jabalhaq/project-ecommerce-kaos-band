'use client';

import { useRouter } from 'next/navigation';
import AuthModal from '@/components/auth/AuthModal';

export default function LoginPage() {
  const router = useRouter();
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <AuthModal isOpen={true} onClose={() => router.push('/')} />
    </div>
  );
}