import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartContainer } from '@/components/shared/ChartContainer';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { Tabs } from '@/components/ui/Tabs';
import { useAppState } from '@/context/AppStateContext';
import { formatChartTickINR, formatINR } from '@/utils/formatters';

type ScenarioMode = 'BASE' | 'OPTIMISTIC' | 'CONSERVATIVE';

export function ForecastScenariosPage() {
  const { dataset } = useAppState();
  const [scenario, setScenario] = useState<ScenarioMode>('OPTIMISTIC');
  const [arRecoveryPct, setArRecoveryPct] = useState<number>(60);
  const [freightReductionPct, setFreightReductionPct] = useState<number>(25);

  const projectedSeries = useMemo(() => {
    const recoveryBonusRupees = Math.round((212_400 * arRecoveryPct) / 100);
    const freightSavingMonthlyRupees = Math.round((16_500 * freightReductionPct) / 100);

    return dataset.scenarioSeries.map((pt, index) => {
      const baseCash = pt.baseCashPaise / 100;
      const customOptimistic =
        baseCash + recoveryBonusRupees + freightSavingMonthlyRupees * (index + 1);
      const conservativeCash = pt.conservativeCashPaise / 100;

      return {
        month: pt.month,
        Revenue: pt.baseRevenuePaise / 100,
        Expenses: pt.baseExpensesPaise / 100,
        'Base Cash': baseCash,
        'Optimistic Cash (Interactive)': customOptimistic,
        'Conservative Cash': conservativeCash,
      };
    });
  }, [dataset.scenarioSeries, arRecoveryPct, freightReductionPct]);

  const endingCash = projectedSeries[projectedSeries.length - 1];
  const selectedEndingValue =
    scenario === 'OPTIMISTIC'
      ? endingCash['Optimistic Cash (Interactive)']
      : scenario === 'CONSERVATIVE'
      ? endingCash['Conservative Cash']
      : endingCash['Base Cash'];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Forecast & Scenarios"
        description="Compare Base, Optimistic, and Conservative 90-day cash & operating projections"
        badge="Module C — Advisory"
      />

      <PageHelpDrawer
        title="90-Day Liquidity Projections & Scenarios"
        purpose="Simulates 90-day cash positions under Base, Optimistic, and Conservative operating assumptions with interactive recovery sliders."
        metrics={[
          { name: 'Base Scenario', desc: 'Historical trend trajectory without operational changes.' },
          { name: 'Optimistic Scenario', desc: 'Accelerated receivables collection and freight expense savings.' },
          { name: 'Conservative Scenario', desc: 'Further payment delays and adverse cash contraction.' },
        ]}
        steps={[
          'Select scenario tab (Optimistic, Base, Conservative).',
          'Use interactive sliders to model overdue receivables recovery percentage and freight cost reductions.',
          'Inspect projected cash reserve lines across Month 1, Month 2, and Month 3.',
        ]}
        limitations="Mathematical forward projection for advisory planning; does not guarantee future cash availability."
      />

      <DisclaimerBanner
        variant="regulatory"
        message="Scenario Projections: Forecasts below simulate 90-day cash flow based on historical run rates and user-adjusted collection and cost-control assumptions."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Controls */}
        <div className="xl:col-span-4 rounded-lg border border-[#E2E8F0] bg-white p-5 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Scenario Assumptions</h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Adjust collection recovery and cost-control levers to preview cash impact
            </p>
          </div>

          <Tabs
            activeTab={scenario}
            onChange={(id) => setScenario(id as ScenarioMode)}
            tabs={[
              { id: 'BASE', label: 'Base' },
              { id: 'OPTIMISTIC', label: 'Optimistic' },
              { id: 'CONSERVATIVE', label: 'Conservative' },
            ]}
          />

          <div className="space-y-4 pt-2 border-t border-slate-100">
            <div>
              <div className="flex justify-between text-xs font-medium text-[#0F172A] mb-1">
                <span>Overdue Receivables Collected</span>
                <span className="tabular-nums text-[#1E40AF]">{arRecoveryPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={10}
                value={arRecoveryPct}
                onChange={(e) => setArRecoveryPct(Number(e.target.value))}
                className="w-full accent-[#1E40AF]"
              />
              <p className="mt-1 text-[11px] text-[#64748B]">
                Inflow from ₹2,12,400 overdue AR:{' '}
                <strong className="text-[#0F172A]">
                  {formatINR(Math.round((21_240_000 * arRecoveryPct) / 100))}
                </strong>
              </p>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[#0F172A] mb-1">
                <span>Freight Overspend Reduction</span>
                <span className="tabular-nums text-[#1E40AF]">{freightReductionPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={freightReductionPct}
                onChange={(e) => setFreightReductionPct(Number(e.target.value))}
                className="w-full accent-[#1E40AF]"
              />
              <p className="mt-1 text-[11px] text-[#64748B]">
                Monthly cost saving:{' '}
                <strong className="text-[#0F172A]">
                  {formatINR(Math.round((1_650_000 * freightReductionPct) / 100))}/mo
                </strong>
              </p>
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-[#64748B]">
              Projected Feb 2027 Cash ({scenario})
            </div>
            <div className="mt-1 text-2xl font-bold tabular-nums text-[#0F172A]">
              {formatINR(Math.round(selectedEndingValue * 100))}
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="xl:col-span-8 min-w-0">
          <ChartContainer
            title="90-Day Cash Flow Scenario Comparison (Dec 2026 – Feb 2027)"
            subtitle="Model projections across Base, Optimistic, and Conservative cases"
            heightClass="h-[360px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={projectedSeries} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis tickFormatter={formatChartTickINR} tick={{ fill: '#64748B', fontSize: 11 }} width={58} />
                <Tooltip formatter={(val: number, name: string) => [formatINR(Math.round(val * 100)), name]} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="Optimistic Cash (Interactive)"
                  stroke="#15803D"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="Base Cash"
                  stroke="#1E40AF"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="Conservative Cash"
                  stroke="#DC2626"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </div>
    </div>
  );
}
