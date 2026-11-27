import { useMemo, useState } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartContainer } from '@/components/shared/ChartContainer';
import { Tabs } from '@/components/ui/Tabs';
import type { MonthlyCashFlowPoint } from '@/types/caflow';
import { formatChartTickINR, formatINR } from '@/utils/formatters';

interface RevenueCashFlowChartProps {
  data: MonthlyCashFlowPoint[];
}

export function RevenueCashFlowChart({ data }: RevenueCashFlowChartProps) {
  const [range, setRange] = useState<'4M' | '2M'>('4M');

  const chartData = useMemo(() => {
    const slice = range === '2M' ? data.slice(-2) : data;
    return slice.map((pt) => ({
      month: pt.month,
      revenue: pt.revenuePaise / 100,
      expenses: pt.expensesPaise / 100,
      cashFlow: pt.cashFlowPaise / 100,
    }));
  }, [data, range]);

  return (
    <ChartContainer
      title="Revenue, Expenses & Operating Cash Flow"
      subtitle="Monthly accrual performance vs net operating cash movement (Demo Data)"
      heightClass="h-[310px]"
      actions={
        <Tabs
          activeTab={range}
          onChange={(id) => setRange(id as '4M' | '2M')}
          tabs={[
            { id: '4M', label: 'Aug–Nov (4M)' },
            { id: '2M', label: 'Oct–Nov (2M)' },
          ]}
        />
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="month"
            tickFormatter={(val: string) => val.replace(' 2026', '')}
            tick={{ fill: '#64748B', fontSize: 11 }}
            tickMargin={6}
            axisLine={{ stroke: '#E2E8F0' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(val: number) => formatChartTickINR(val)}
            tick={{ fill: '#64748B', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={58}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#E2E8F0',
              borderRadius: '8px',
              fontSize: '12px',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
            formatter={(value: number, name: string) => [
              formatINR(Math.round(value * 100)),
              name,
            ]}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
            iconType="circle"
          />
          <Bar
            dataKey="revenue"
            name="Revenue"
            fill="#1E40AF"
            radius={[4, 4, 0, 0]}
            barSize={24}
          />
          <Bar
            dataKey="expenses"
            name="Expenses"
            fill="#94A3B8"
            radius={[4, 4, 0, 0]}
            barSize={24}
          />
          <Line
            type="monotone"
            dataKey="cashFlow"
            name="Operating Cash Flow"
            stroke="#D97706"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#D97706', strokeWidth: 2, stroke: '#FFFFFF' }}
            activeDot={{ r: 6 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
