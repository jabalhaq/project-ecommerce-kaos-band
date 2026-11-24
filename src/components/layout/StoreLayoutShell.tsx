'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AuthSync from '@/components/auth/AuthSync';

export default function StoreLayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  // If in admin CMS, render children purely without customer navbar or footer
  if (isAdmin) {
    return (
      <>
        <AuthSync />
        {children}
      </>
    );
  }

  // Customer Storefront Layout
  return (
    <>
      <AuthSync />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
