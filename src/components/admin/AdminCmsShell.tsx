'use client';

import React, { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminTopHeader from './AdminTopHeader';

export default function AdminCmsShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#080808] text-[#F4EBD9] flex">
      {/* ── 1. Dedicated Admin CMS Sidebar ── */}
      <AdminSidebar
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />

      {/* ── 2. Main Admin Workstation Area ── */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopHeader onMobileOpen={() => setMobileSidebarOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
