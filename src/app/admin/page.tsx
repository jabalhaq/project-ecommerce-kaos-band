import { Suspense } from 'react';
import StatsOverview from '@/components/admin/StatsOverview';
import QuickLinks from '@/components/admin/QuickLinks';

export const metadata = {
  title: 'Admin Dashboard | SALAH SKENA',
  description: 'Administrative overview of sales, inventory, and users.',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="p-5 sm:p-6 rounded-2xl bg-[#0e0e0e]/90 border border-[#F4EBD9]/10 animate-pulse space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="h-3 w-28 bg-white/10 rounded" />
            <div className="w-9 h-9 rounded-xl bg-white/5" />
          </div>
          <div className="space-y-2">
            <div className="h-8 w-36 bg-white/15 rounded" />
            <div className="h-3 w-24 bg-white/10 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl text-[#F4EBD9] font-black">
          Admin Dashboard
        </h1>
        <p className="text-xs font-mono text-[#D97706] uppercase tracking-wider mt-1">
          SALAH SKENA ARCHIVE // CONTROL STATION
        </p>
      </div>

      <Suspense fallback={<StatsSkeleton />}>
        <StatsOverview />
      </Suspense>

      <QuickLinks />
    </div>
  );
}
