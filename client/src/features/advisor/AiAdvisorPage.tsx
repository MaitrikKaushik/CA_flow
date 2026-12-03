import React, { useState } from 'react';
import { CheckCircle2, Send, Sparkles } from 'lucide-react';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppState } from '@/context/AppStateContext';
import {
  INITIAL_ADVISOR_MESSAGES,
  SUGGESTED_ADVISOR_QUESTIONS,
  generateMockAdvisorReply,
} from '@/mocks/advisorMockResponses';
import type { AdvisorMessage } from '@/types/caflow';
import { formatINR } from '@/utils/formatters';

export function AiAdvisorPage() {
  const { activeBusiness, dataset } = useAppState();
  const [messages, setMessages] = useState<AdvisorMessage[]>(INITIAL_ADVISOR_MESSAGES);
  const [input, setInput] = useState('');

  const sendQuestion = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const userMsg: AdvisorMessage = {
      id: `user-${Date.now()}`,
      sender: 'USER',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      content: trimmed,
    };

    const reply = generateMockAdvisorReply(trimmed, activeBusiness.name, dataset);
    setMessages((prev) => [...prev, userMsg, reply]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Financial Advisor"
        description="Ask plain-language questions grounded in verified general ledger and receivables data"
        badge="Intelligence Engine"
      />

      <PageHelpDrawer
        title="AI Financial Advisor (Grounded Financial Intelligence)"
        purpose="Allows business owners and accountants to ask natural language questions regarding cash flow, overdue debts, and budget anomalies."
        metrics={[
          { name: 'Grounded Facts', desc: 'Verifiable numbers extracted directly from active general ledger accounts and receivables ageing.' },
          { name: 'Strategic Advisory', desc: 'Operational recommendations to safeguard liquidity and accelerate collections.' },
        ]}
        steps={[
          'Click on any suggested query pill or type custom questions in the chat bar.',
          'Review the split between verified accounting facts and strategic advisory recommendations.',
          'Verify underlying data points against the corresponding Accounting or Advisory pages.',
        ]}
        limitations="Recommendations are evidence-grounded and cross-referenced with active ledger records."
      />

      <DisclaimerBanner variant="ai" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Chat Interface */}
        <div className="xl:col-span-8 flex flex-col rounded-lg border border-[#E2E8F0] bg-white overflow-hidden min-h-[540px]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-slate-50/70 px-4 py-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#1E40AF]" />
              <span className="text-sm font-semibold text-[#0F172A]">
                Advisory Conversation ({activeBusiness.name})
              </span>
            </div>
            <StatusBadge label="Grounded in Active Books" tone="positive" />
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 max-h-[420px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'USER' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-lg px-4 py-3 text-xs leading-relaxed ${
                    msg.sender === 'USER'
                      ? 'bg-[#1E40AF] text-white'
                      : 'border border-[#E2E8F0] bg-slate-50 text-[#0F172A]'
                  }`}
                >
                  <p className="font-medium">{msg.content}</p>

                  {msg.verifiedFacts && msg.verifiedFacts.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D] mb-1">
                        Verified Accounting Facts
                      </div>
                      <ul className="space-y-1 text-[#334155]">
                        {msg.verifiedFacts.map((fact, idx) => (
                          <li key={idx}>• {fact}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.interpretations && msg.interpretations.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">
                        Advisory Analysis & Interpretation
                      </div>
                      <ul className="space-y-1 text-[#475569]">
                        {msg.interpretations.map((interp, idx) => (
                          <li key={idx}>• {interp}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.nextSteps && msg.nextSteps.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1E40AF] mb-1">
                        Recommended Next Steps
                      </div>
                      <ul className="space-y-1 text-[#0F172A]">
                        {msg.nextSteps.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[#1E40AF]" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <span className="mt-1 text-[10px] text-[#64748B]">{msg.timestamp}</span>
              </div>
            ))}
          </div>

          {/* Suggested Questions & Input */}
          <div className="border-t border-[#E2E8F0] bg-slate-50/50 p-3 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_ADVISOR_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] text-[#475569] hover:border-[#1E40AF] hover:text-[#1E40AF] cursor-pointer transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about cash flow, overdue invoices, duplicate payouts, or GST..."
                className="h-9 flex-1 rounded-md border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E40AF] focus:outline-none"
              />
              <Button
                type="submit"
                variant="primary"
                leftIcon={<Send className="h-3.5 w-3.5" />}
                disabled={!input.trim()}
              >
                Send
              </Button>
            </form>
          </div>
        </div>

        {/* Financial Context Sidebar */}
        <aside className="xl:col-span-4 space-y-4">
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#0F172A]">Financial Context Snapshot</h3>
            <p className="text-xs text-[#64748B]">
              Pre-computed metrics passed as read-only context (zero arithmetic performed by AI).
            </p>
            <div className="divide-y divide-slate-100 text-xs">
              <div className="flex justify-between py-2">
                <span className="text-[#64748B]">Health Score</span>
                <span className="font-semibold tabular-nums text-[#D97706]">
                  {dataset.healthScore.score} / 100
                </span>
              </div>
              {dataset.kpis.map((k) => (
                <div key={k.id} className="flex justify-between py-2">
                  <span className="text-[#64748B]">{k.label}</span>
                  <span className="font-semibold tabular-nums text-[#0F172A]">
                    {formatINR(k.amountPaise)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between py-2">
                <span className="text-[#64748B]">Open Risk Alerts</span>
                <span className="font-semibold tabular-nums text-[#DC2626]">
                  {dataset.riskFindings.filter((f) => f.status === 'OPEN').length} Active
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
