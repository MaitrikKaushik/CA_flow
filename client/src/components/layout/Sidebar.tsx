import {
  ChevronLeft,
  ChevronRight,
  Landmark,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { NAVIGATION_GROUPS } from '@/config/navigation';
import { useAppState } from '@/context/AppStateContext';
import { FINANCIAL_YEARS } from '@/mocks/sharmaDemoData';
import type { UserRole } from '@/types/caflow';
import { cn } from '@/utils/formatters';

export function Sidebar() {
  const {
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
    businesses,
    activeBusiness,
    setActiveBusinessId,
    financialYear,
    setFinancialYear,
    role,
    setRole,
  } = useAppState();

  const renderNavContent = (isMobile: boolean) => {
    const collapsed = isMobile ? false : sidebarCollapsed;

    return (
      <div className="flex h-full flex-col bg-[#17324F] text-slate-200 select-none border-r border-[#12283E]">
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-[#1E3F63] px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#178F86] text-white shadow-xs">
              <Landmark className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-sm font-semibold tracking-tight text-white flex items-center gap-1.5">
                  CAFlow
                  <span className="text-[10px] font-normal uppercase tracking-wider text-[#178F86] bg-[#12746C]/30 px-1.5 py-0.2 rounded">SaaS</span>
                </div>
                <div className="truncate text-[11px] text-slate-300">
                  Financial Management
                </div>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5" aria-label="Main navigation">
          {NAVIGATION_GROUPS.map((group) => (
            <div key={group.id}>
              {!collapsed ? (
                <div className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.label}
                </div>
              ) : (
                <div className="mx-2 mb-1.5 border-t border-slate-800" />
              )}

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/'}
                      onClick={() => {
                        if (isMobile) setMobileNavOpen(false);
                      }}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all duration-150',
                          collapsed && 'justify-center px-2',
                          isActive
                            ? 'bg-[#1E3F63] text-white shadow-xs border-l-3 border-[#178F86]'
                            : 'text-slate-300 hover:bg-[#1E3F63]/50 hover:text-white'
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Workspace Footer */}
        <div className="border-t border-slate-800 px-3 py-3 space-y-2.5">
          {isMobile && (
            <div className="space-y-2 pb-2 border-b border-slate-800">
              <div className="space-y-1">
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Business
                </label>
                <select
                  value={activeBusiness.id}
                  onChange={(e) => setActiveBusinessId(e.target.value)}
                  className="w-full rounded bg-slate-800 px-2 py-1.5 text-xs text-white border border-slate-700 focus:outline-none"
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    FY
                  </label>
                  <select
                    value={financialYear}
                    onChange={(e) => setFinancialYear(e.target.value)}
                    className="w-full rounded bg-slate-800 px-2 py-1.5 text-xs text-white border border-slate-700 focus:outline-none"
                  >
                    {FINANCIAL_YEARS.map((fy) => (
                      <option key={fy} value={fy}>
                        {fy}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full rounded bg-slate-800 px-2 py-1.5 text-xs text-white border border-slate-700 focus:outline-none"
                  >
                    <option value="OWNER">Owner</option>
                    <option value="ACCOUNTANT">Accountant</option>
                    <option value="REVIEWER">Reviewer</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {!collapsed ? (
            <div className="rounded-md bg-slate-800/60 px-2.5 py-2">
              <div className="text-[11px] font-medium text-slate-200">Financial Platform</div>
              <div className="text-[10px] text-slate-400">
                INR (₹) · Double-Entry Ledger
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <span className="h-2 w-2 rounded-full bg-emerald-400" title="CAFlow Workspace Active" />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={cn(
          'hidden lg:block fixed inset-y-0 left-0 z-30 border-r border-slate-800 transition-all duration-200',
          sidebarCollapsed ? 'w-[72px]' : 'w-[256px]'
        )}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full shadow-2xl">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
