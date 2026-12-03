import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, FileText } from 'lucide-react';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { Button } from '@/components/ui/Button';
import { FormField, inputBaseClasses } from '@/components/ui/FormField';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge, getStatusTone } from '@/components/ui/StatusBadge';
import { Tabs } from '@/components/ui/Tabs';
import { useAppState } from '@/context/AppStateContext';
import type { ExceptionStatus, RiskFinding } from '@/types/caflow';

export function AuditExceptionsPage() {
  const { dataset, updateExceptionStatus } = useAppState();
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [selectedFinding, setSelectedFinding] = useState<RiskFinding | null>(null);
  const [evidenceNote, setEvidenceNote] = useState('');

  const filtered = useMemo(
    () =>
      dataset.riskFindings.filter(
        (f) => severityFilter === 'ALL' || f.severity === severityFilter
      ),
    [dataset.riskFindings, severityFilter]
  );

  const openCount = dataset.riskFindings.filter((f) => f.status === 'OPEN').length;
  const totalExposure = dataset.riskFindings.reduce((acc, f) => acc + f.amountPaise, 0);

  const handleSaveEvidence = (newStatus: ExceptionStatus) => {
    if (!selectedFinding) return;
    updateExceptionStatus(selectedFinding.id, newStatus, evidenceNote.trim() || undefined);
    setSelectedFinding(null);
    setEvidenceNote('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit & Exceptions"
        description="Automated internal verification checks for duplicate payments, anomalies, and control gaps"
        badge="Module B — Audit & Tax"
      />

      <PageHelpDrawer
        title="Audit & Exceptions Engine"
        purpose="Screens financial vouchers for duplicate payouts, split transactions below authorization thresholds, and vendor anomalies."
        metrics={[
          { name: 'Open Exceptions', desc: 'Flagged control risks requiring investigation or justification.' },
          { name: 'Flagged Exposure', desc: 'Total cumulative rupee value at risk across unresolved exceptions.' },
          { name: 'Status Workflow', desc: 'OPEN → UNDER_REVIEW → RESOLVED or DISMISSED with immutable audit notes.' },
        ]}
        steps={[
          'Filter exceptions by severity (Critical, High, Medium, Low).',
          'Click on an exception to review the 5-part explainable analysis (what happened, why it matters, recommended action).',
          'Input audit evidence note and update status to Resolved or Dismissed.',
        ]}
        limitations="Internal control screening engine; software checks do not constitute statutory audit certification or CA attestation."
      />

      <DisclaimerBanner variant="regulatory" />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Open Exceptions</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-[#DC2626]">
            {openCount} / {dataset.riskFindings.length}
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Flagged Financial Exposure</div>
          <div className="mt-1 text-2xl font-semibold text-[#0F172A]">
            <CurrencyDisplay paise={totalExposure} />
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Critical Duplicate Alert</div>
          <div className="mt-1 text-sm font-semibold text-[#0F172A]">
            PAY-201 & PAY-202 (₹12,000)
          </div>
          <div className="mt-0.5 text-[11px] text-[#64748B]">Bharat Steel Traders</div>
        </div>
      </div>

      <Tabs
        activeTab={severityFilter}
        onChange={setSeverityFilter}
        tabs={[
          { id: 'ALL', label: 'All Findings', count: dataset.riskFindings.length },
          { id: 'CRITICAL', label: 'Critical' },
          { id: 'HIGH', label: 'High' },
          { id: 'MEDIUM', label: 'Medium' },
          { id: 'LOW', label: 'Low' },
        ]}
      />

      <div className="space-y-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge label={item.severity} tone={getStatusTone(item.severity)} />
                  <StatusBadge label={item.status.replace('_', ' ')} tone={getStatusTone(item.status)} dot />
                  <span className="font-mono text-[11px] text-[#64748B]">{item.code}</span>
                </div>
                <h3 className="text-base font-semibold text-[#0F172A]">{item.title}</h3>
                <p className="text-xs text-[#475569]">{item.whatHappened}</p>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <div className="text-[11px] uppercase tracking-wider text-[#64748B]">Impact</div>
                <div className="text-lg font-semibold text-[#0F172A]">
                  <CurrencyDisplay paise={item.amountPaise} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-md bg-slate-50 p-3 text-xs md:grid-cols-2">
              <div>
                <span className="font-semibold text-[#0F172A]">What is wrong: </span>
                <span className="text-[#475569]">{item.whatIsWrong}</span>
              </div>
              <div>
                <span className="font-semibold text-[#0F172A]">Why it matters: </span>
                <span className="text-[#475569]">{item.whyItMatters}</span>
              </div>
            </div>

            {item.evidenceNote && (
              <div className="flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-[#1E40AF]">
                <FileText className="h-3.5 w-3.5 shrink-0" />
                <span>
                  <strong>Evidence / Review Note:</strong> {item.evidenceNote}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] text-[#64748B]">
                Linked Records: {item.linkedRecords.join(' · ')}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setSelectedFinding(item);
                    setEvidenceNote(item.evidenceNote ?? '');
                  }}
                >
                  Attach Evidence / Update Status
                </Button>
                {item.status !== 'RESOLVED' && (
                  <Button
                    size="sm"
                    variant="primary"
                    leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    onClick={() => updateExceptionStatus(item.id, 'RESOLVED')}
                  >
                    Mark Resolved
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(selectedFinding)}
        onClose={() => setSelectedFinding(null)}
        title="Audit Exception Investigation"
        subtitle={selectedFinding?.title}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-[#475569]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1E40AF]" />
            <span>{selectedFinding?.whatCouldHappenNext}</span>
          </div>

          <FormField label="Evidence / Working Paper Note">
            <textarea
              rows={3}
              value={evidenceNote}
              onChange={(e) => setEvidenceNote(e.target.value)}
              placeholder="e.g., Verified UTR with HDFC Bank; requested credit adjustment from Bharat Steel."
              className={inputBaseClasses}
            />
          </FormField>

          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setSelectedFinding(null)}>
              Cancel
            </Button>
            <Button variant="secondary" onClick={() => handleSaveEvidence('UNDER_REVIEW')}>
              Move to Under Review
            </Button>
            <Button variant="primary" onClick={() => handleSaveEvidence('RESOLVED')}>
              Save & Mark Resolved
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
