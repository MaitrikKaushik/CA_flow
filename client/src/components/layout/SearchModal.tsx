import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '@/components/ui/Modal';
import { ALL_NAV_ITEMS } from '@/config/navigation';
import { useAppState } from '@/context/AppStateContext';
import { formatINR } from '@/utils/formatters';

export function SearchModal() {
  const navigate = useNavigate();
  const { searchOpen, setSearchOpen, dataset } = useAppState();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [setSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    const pages = ALL_NAV_ITEMS.filter(
      (item) =>
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.moduleLabel.toLowerCase().includes(q)
    ).slice(0, 5);

    const risks = dataset.riskFindings
      .filter(
        (r) =>
          !q ||
          r.title.toLowerCase().includes(q) ||
          r.shortDescription.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const txns = dataset.transactions
      .filter(
        (t) =>
          !q ||
          t.reference.toLowerCase().includes(q) ||
          t.party.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      )
      .slice(0, 4);

    return { pages, risks, txns };
  }, [query, dataset]);

  const goTo = (path: string) => {
    setSearchOpen(false);
    setQuery('');
    navigate(path);
  };

  return (
    <Modal
      open={searchOpen}
      onClose={() => setSearchOpen(false)}
      title="Search CAFlow"
      subtitle="Jump to pages, risk exceptions, or demo transactions"
      size="lg"
    >
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, INV-101, Bharat Steel, GSTR-2B..."
            className="w-full rounded-md border border-[#E2E8F0] bg-slate-50 py-2 pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
          />
        </div>

        {results.pages.length > 0 && (
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Workspace Pages
            </div>
            <div className="divide-y divide-slate-100 rounded-md border border-[#E2E8F0]">
              {results.pages.map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.path}
                    type="button"
                    onClick={() => goTo(p.path)}
                    className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#1E40AF]" />
                      <div>
                        <div className="text-xs font-medium text-[#0F172A]">{p.label}</div>
                        <div className="text-[11px] text-[#64748B]">{p.moduleLabel}</div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {results.risks.length > 0 && (
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Risk Alerts & Exceptions
            </div>
            <div className="divide-y divide-slate-100 rounded-md border border-[#E2E8F0]">
              {results.risks.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => goTo(r.targetRoute)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-xs font-medium text-[#0F172A] truncate">{r.title}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{r.shortDescription}</div>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[#DC2626] shrink-0">
                    {formatINR(r.amountPaise)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {results.txns.length > 0 && (
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Transactions
            </div>
            <div className="divide-y divide-slate-100 rounded-md border border-[#E2E8F0]">
              {results.txns.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => goTo('/accounting/transactions')}
                  className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-slate-50 cursor-pointer"
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-xs font-medium text-[#0F172A] truncate">
                      {t.reference} · {t.party}
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">{t.description}</div>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[#0F172A] shrink-0">
                    {formatINR(t.amountPaise)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
