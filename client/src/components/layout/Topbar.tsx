import { Bell, Building2, Calendar, ChevronRight, Menu, Search, Shield, UserCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Dropdown } from '@/components/ui/Dropdown';
import { findNavItemByPath } from '@/config/navigation';
import { useAppState } from '@/context/AppStateContext';
import { FINANCIAL_YEARS } from '@/mocks/sharmaDemoData';
import type { UserRole } from '@/types/caflow';

export function Topbar() {
  const location = useLocation();
  const navItem = findNavItemByPath(location.pathname);

  const {
    businesses,
    activeBusiness,
    setActiveBusinessId,
    financialYear,
    setFinancialYear,
    role,
    setRole,
    persona,
    setMobileNavOpen,
    setSearchOpen,
    notificationsOpen,
    setNotificationsOpen,
    unreadNotificationsCount,
    backendConnected,
    loadingBackend,
  } = useAppState();

  const businessOptions = businesses.map((biz) => ({
    value: biz.id,
    label: biz.name,
    description: `${biz.city} · GSTIN ${biz.gstin}`,
  }));

  const fyOptions = FINANCIAL_YEARS.map((fy) => ({
    value: fy,
    label: fy,
    description: fy === 'FY 2026–27' ? 'Apr 2026 – Mar 2027' : 'Apr 2025 – Mar 2026',
  }));

  const roleOptions = [
    {
      value: 'OWNER',
      label: 'Owner',
      description: 'Rajesh Sharma — Full access',
      badge: 'Full',
    },
    {
      value: 'ACCOUNTANT',
      label: 'Accountant',
      description: 'Priya Verma — Books & recon',
      badge: 'Ops',
    },
    {
      value: 'REVIEWER',
      label: 'Reviewer',
      description: 'CA Ananya Rao — Read-only + audit',
      badge: 'Audit',
    },
  ];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 lg:px-6">
      {/* Left: Mobile Trigger + Breadcrumb & Title */}
      <div className="flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden shrink-0 rounded-md border border-[#E2E8F0] p-2 text-[#475569] hover:bg-slate-50 cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] truncate">
            <span className="shrink-0">CAFlow</span>
            <ChevronRight className="h-3 w-3 shrink-0" />
            <span className="truncate">{navItem.moduleLabel}</span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="truncate text-sm sm:text-base font-semibold text-[#0F172A]">
              {navItem.label}
            </h1>
            {backendConnected ? (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#E7F6F5] text-[#178F86] border border-[#B5E7E3]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#178F86] animate-pulse" />
                API Connected
              </span>
            ) : loadingBackend ? (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#FBF6EB] text-[#D6A84B] border border-[#F1E0B8]">
                Connecting...
              </span>
            ) : (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                Local Session
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Business Selector, FY, Search, Notifications, Role & Profile */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden md:block">
          <Dropdown
            value={activeBusiness.id}
            options={businessOptions}
            onChange={setActiveBusinessId}
            icon={<Building2 className="h-3.5 w-3.5 text-[#17324F]" />}
            align="right"
          />
        </div>

        <div className="hidden xl:block">
          <Dropdown
            value={financialYear}
            options={fyOptions}
            onChange={setFinancialYear}
            icon={<Calendar className="h-3.5 w-3.5 text-[#64748B]" />}
            align="right"
          />
        </div>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search workspace"
          className="inline-flex h-8 items-center gap-2 rounded-md border border-[#E2E8F0] bg-slate-50 px-2.5 text-xs text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Search...</span>
          <kbd className="hidden xl:inline rounded border border-slate-200 bg-white px-1 text-[10px] text-slate-400">
            Ctrl K
          </kbd>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((prev) => !prev)}
            aria-label="Toggle notifications"
            aria-expanded={notificationsOpen}
            className="relative flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50 cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-semibold text-white tabular-nums">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
        </div>

        <div className="hidden sm:block">
          <Dropdown
            value={role}
            options={roleOptions}
            onChange={(val) => setRole(val as UserRole)}
            prefixLabel="Role:"
            icon={<Shield className="h-3.5 w-3.5 text-[#17324F]" />}
            align="right"
          />
        </div>

        {/* User Profile Pill */}
        <div
          className="hidden 2xl:flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F4F7FA] px-2.5 py-1"
          title={`${persona.name} — ${persona.title}`}
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#17324F] text-[11px] font-semibold text-white">
            {persona.name
              .split(' ')
              .slice(0, 2)
              .map((p) => p[0])
              .join('')}
          </div>
          <div className="leading-tight">
            <div className="text-xs font-medium text-[#17324F]">{persona.name}</div>
            <div className="flex items-center gap-1 text-[10px] text-[#64748B]">
              <UserCheck className="h-2.5 w-2.5 text-[#178F86]" />
              <span>{persona.title}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
