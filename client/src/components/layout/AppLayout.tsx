import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppState } from '@/context/AppStateContext';
import { cn } from '@/utils/formatters';
import { NotificationPanel } from './NotificationPanel';
import { SearchModal } from './SearchModal';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { QuickActionModals } from '@/features/dashboard/QuickActionModals';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useAppState();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar />

      <div
        className={cn(
          'flex min-h-screen flex-col transition-all duration-200',
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[256px]'
        )}
      >
        <Topbar />

        <main className="flex-1 px-4 py-6 lg:px-6">
          <div className="mx-auto max-w-[1440px] space-y-6">{children}</div>
        </main>
      </div>

      <NotificationPanel />
      <SearchModal />
      <QuickActionModals />
    </div>
  );
}
