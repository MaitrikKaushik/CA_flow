import { useMemo, useState } from 'react';
import { Download, History } from 'lucide-react';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Tabs } from '@/components/ui/Tabs';
import { useAppState } from '@/context/AppStateContext';
import { formatDateTimeIN } from '@/utils/formatters';
import { exportToCSV } from '@/utils/csvExport';

export function AuditTrailPage() {
  const { dataset } = useAppState();
  const [moduleFilter, setModuleFilter] = useState('ALL');

  const events = useMemo(
    () =>
      dataset.auditTrail.filter(
        (ev) => moduleFilter === 'ALL' || ev.module === moduleFilter
      ),
    [dataset.auditTrail, moduleFilter]
  );

  const handleExportCsv = () => {
    exportToCSV(
      'CAFlow_Audit_Trail',
      events.map((ev) => ({
        Timestamp: formatDateTimeIN(ev.timestamp),
        Actor: ev.user,
        Role: ev.role,
        Action: ev.action,
        Module: ev.module,
        RelatedRecord: ev.relatedRecord,
        Details: ev.details,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Trail"
        description="Chronological activity timeline across ledger postings, exception reviews, and user actions"
        badge="Module B — Audit & Tax"
        actions={
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExportCsv}
          >
            Export Log (CSV)
          </Button>
        }
      />

      <PageHelpDrawer
        title="Immutable Audit Trail & Activity Log"
        purpose="Maintains an append-only, tamper-evident chronological timeline of all user and system modifications across ledger entries and audit resolutions."
        metrics={[
          { name: 'Timestamp & User Persona', desc: 'Tracks who performed each action (Owner, Accountant, Reviewer) with exact UTC/IST timestamps.' },
          { name: 'Module Categorization', desc: 'Separates Accounting postings, Audit reviews, and System configuration changes.' },
        ]}
        steps={[
          'Filter the event log by module category (Accounting, Audit & Recon, System).',
          'Inspect the related record ID and audit justification note for each action.',
          'Verify that manual invoice, transaction, or bank matching actions appear in real-time.',
        ]}
        limitations="Persists append-only chronological log of all bookkeeping, exception reviews, and system modifications."
      />

      <Tabs
        activeTab={moduleFilter}
        onChange={setModuleFilter}
        tabs={[
          { id: 'ALL', label: 'All Events', count: dataset.auditTrail.length },
          { id: 'ACCOUNTING', label: 'Accounting' },
          { id: 'AUDIT', label: 'Audit & Recon' },
          { id: 'SYSTEM', label: 'System' },
        ]}
      />

      <div className="rounded-lg border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]">
        {events.map((ev) => (
          <div key={ev.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[#475569]">
                <History className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-[#0F172A]">{ev.action}</span>
                  <StatusBadge label={ev.module} tone="neutral" />
                  <StatusBadge label={ev.role} tone="brand" />
                </div>
                <p className="mt-0.5 text-xs text-[#64748B]">{ev.details}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[#64748B]">
                  <span>
                    Actor: <strong className="text-[#0F172A]">{ev.user}</strong>
                  </span>
                  <span>
                    Record: <span className="font-mono text-[#1E40AF]">{ev.relatedRecord}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="text-xs text-[#64748B] whitespace-nowrap shrink-0">
              {formatDateTimeIN(ev.timestamp)}
            </div>
          </div>
        ))}
      </div>

      <DisclaimerBanner variant="regulatory" />
    </div>
  );
}
