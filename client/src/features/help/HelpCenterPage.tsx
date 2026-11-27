import React, { useState } from 'react';
import { HelpCircle, BookOpen, Search, Shield, Calculator, CheckCircle2, ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Tabs } from '@/components/ui/Tabs';

export function HelpCenterPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'glossary' | 'statuses' | 'faq'>('glossary');

  const financialTerms = [
    { term: 'Revenue', formula: 'Sum of recognized sales invoices', desc: 'Total gross value of goods and services delivered before deducting operating costs.' },
    { term: 'Net Profit', formula: 'Total Revenue - Total Operating Expenses', desc: 'Accrual profit retained after direct production, logistics, and admin expenditures.' },
    { term: 'Operating Cash Flow', formula: 'Net Profit +/- Working Capital adjustments', desc: 'Actual liquidity generated from core operations; differs from accrual profit due to timing of collections and payables.' },
    { term: 'DSO (Days Sales Outstanding)', formula: '(Total Receivables / Period Revenue) * Days in Period', desc: 'Average days taken by the business to convert sales invoices into collected cash in bank.' },
    { term: 'DPO (Days Payable Outstanding)', formula: '(Total Payables / Cost of Goods Sold) * Days in Period', desc: 'Average days the business takes to pay its suppliers and vendors.' },
    { term: 'Working Capital', formula: 'Current Assets - Current Liabilities', desc: 'Available operating buffer to satisfy short-term commitments.' },
  ];

  const statuses = [
    { label: 'OPEN', module: 'Audit & Exceptions', desc: 'Detected control exception requiring review or evidence.' },
    { label: 'UNDER_REVIEW', module: 'Audit & Exceptions', desc: 'Exception currently being investigated by management or external auditor.' },
    { label: 'RESOLVED', module: 'Audit & Exceptions', desc: 'Exception reviewed, verified, or rectified with audit evidence note.' },
    { label: 'MATCHED', module: 'Bank & GST Recon', desc: 'Entity record matches verified external statement line item.' },
    { label: 'UNMATCHED', module: 'Bank & GST Recon', desc: 'Record present in statement but missing corresponding book ledger entry.' },
    { label: 'OVERDUE', module: 'Invoices & Payables', desc: 'Past agreed credit due date without full settlement.' },
    { label: 'HEALTHY', module: 'Health Engine', desc: 'Pillar meets benchmark safety thresholds (>80% score).' },
    { label: 'AT_RISK', module: 'Health Engine', desc: 'Pillar displays material deviation requiring immediate remediation.' },
  ];

  const faqs = [
    { q: 'Why is Operating Cash Flow different from Net Profit?', a: 'Net profit records revenue when invoiced (accrual accounting). Cash flow records actual cash received and disbursed. If customers take 45 days to pay, profit may be high while cash is temporarily low.' },
    { q: 'Does CAFlow file GST or certify statutory audit returns?', a: 'No. CAFlow is an internal management and audit preparedness tool. It provides automated verification and reconciliations, but does not substitute for statutory CA audit certification or official GST portal filing.' },
    { q: 'How does the 5-pillar Financial Health Score work?', a: 'It computes an index (0-100) from Cash Flow (25 pts), Profitability (20 pts), Receivables (20 pts), Compliance (20 pts), and Budgets (15 pts).' },
    { q: 'Can I import real banking and invoice CSV files?', a: 'Yes. CAFlow provides an in-browser CSV parser with format validation, header verification, and duplicate check.' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Knowledge Base & Help Center"
        description="Searchable reference for financial formulas, status workflows, and system guides"
        badge="Contextual Help"
      />

      <DisclaimerBanner variant="regulatory" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          variant="underline"
          activeTab={activeTab}
          onChange={(tab) => setActiveTab(tab as any)}
          tabs={[
            { id: 'glossary', label: 'Financial Metrics & Formulas' },
            { id: 'statuses', label: 'Status & Tag Glossary' },
            { id: 'faq', label: 'Frequently Asked Questions' },
          ]}
        />
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search definitions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-64 rounded-md border border-slate-200 bg-white pl-9 pr-3 text-xs focus:border-[#1E40AF] focus:outline-none"
          />
        </div>
      </div>

      {activeTab === 'glossary' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {financialTerms
            .filter((t) => !searchTerm || t.term.toLowerCase().includes(searchTerm.toLowerCase()) || t.desc.toLowerCase().includes(searchTerm.toLowerCase()))
            .map((item, idx) => (
              <div key={idx} className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-[#1E40AF]" />
                  <h3 className="text-sm font-semibold text-slate-900">{item.term}</h3>
                </div>
                <div className="rounded bg-slate-50 p-2 font-mono text-xs text-slate-700">
                  Formula: {item.formula}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
        </div>
      )}

      {activeTab === 'statuses' && (
        <div className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
          {statuses
            .filter((s) => !searchTerm || s.label.toLowerCase().includes(searchTerm.toLowerCase()) || s.desc.toLowerCase().includes(searchTerm.toLowerCase()))
            .map((st, idx) => (
              <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge label={st.label} tone="brand" />
                    <span className="text-xs font-medium text-slate-500">• {st.module}</span>
                  </div>
                  <p className="text-xs text-slate-600">{st.desc}</p>
                </div>
              </div>
            ))}
        </div>
      )}

      {activeTab === 'faq' && (
        <div className="space-y-3">
          {faqs.map((f, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#1E40AF]" />
                {f.q}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed pl-6">{f.a}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
