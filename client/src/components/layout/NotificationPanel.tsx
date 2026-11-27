import { useEffect, useRef } from 'react';
import { AlertCircle, AlertTriangle, CheckCheck, ArrowRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppState } from '@/context/AppStateContext';
import { cn } from '@/utils/formatters';

export function NotificationPanel() {
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);
  const {
    notificationsOpen,
    setNotificationsOpen,
    dataset,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAppState();

  useEffect(() => {
    if (!notificationsOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotificationsOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [notificationsOpen, setNotificationsOpen]);

  if (!notificationsOpen) return null;

  return (
    <div className="fixed inset-0 z-10" onClick={() => setNotificationsOpen(false)}>
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="fixed right-4 top-[68px] z-40 w-[360px] max-w-[calc(100vw-2rem)] rounded-lg border border-[#E2E8F0] bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">Risk & Compliance Alerts</h3>
            <p className="text-[11px] text-[#64748B]">
              {unreadNotificationsCount} unread items in active demo workspace
            </p>
          </div>
          <div className="flex items-center gap-1">
            {unreadNotificationsCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[#1E40AF] hover:bg-blue-50 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setNotificationsOpen(false)}
              aria-label="Close notifications"
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="max-h-[380px] divide-y divide-[#E2E8F0] overflow-y-auto">
          {dataset.notifications.map((item) => {
            const Icon = item.severity === 'CRITICAL' ? AlertCircle : AlertTriangle;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  markNotificationRead(item.id);
                  setNotificationsOpen(false);
                  navigate(item.targetRoute);
                }}
                className={cn(
                  'w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 flex items-start gap-3 cursor-pointer',
                  !item.read && 'bg-blue-50/30'
                )}
              >
                <div
                  className={cn(
                    'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md',
                    item.severity === 'CRITICAL'
                      ? 'bg-red-50 text-[#DC2626]'
                      : 'bg-amber-50 text-[#D97706]'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A] truncate">
                      {item.title}
                    </span>
                    {!item.read && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#1E40AF]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#64748B] line-clamp-2">
                    {item.description}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                    <span>{item.timestamp}</span>
                    <span className="inline-flex items-center gap-0.5 font-medium text-[#1E40AF]">
                      Inspect <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
