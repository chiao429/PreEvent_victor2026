import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
  Text,
} from 'recharts';
import type { QuestionOption } from '../types';

interface Props {
  options: QuestionOption[];
  totalResponses: number;
  compact?: boolean;
}

const COLORS = [
  '#4F46E5', '#7C3AED', '#0891B2', '#059669',
  '#D97706', '#DC2626', '#DB2777', '#65A30D',
];

export function ResultChart({ options, totalResponses, compact = false }: Props) {
  const [chartWidth, setChartWidth] = useState(640);
  const data = options.map((opt) => ({
    label: opt.label,
    count: opt.count,
    pct: totalResponses > 0 ? Math.round((opt.count / totalResponses) * 100) : 0,
  }));

  const fontSize = chartWidth < 480 ? 20 : 28;
  const labelWidth = compact ? 90 : Math.min(400, Math.round(chartWidth * 0.42));
  const labelTextWidth = Math.max(fontSize, labelWidth - 16);
  const charsPerLine = Math.floor(labelTextWidth / fontSize);
  const maxLines = Math.max(1, ...data.map(({ label }) => Math.ceil(label.length / charsPerLine)));
  const barHeight = compact ? 36 : Math.max(64, Math.ceil(maxLines * fontSize * 1.2) + 12);
  const chartHeight = Math.max(data.length * barHeight + 40, 120);

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={chartHeight} onResize={compact ? undefined : setChartWidth}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: compact ? 60 : 80, bottom: 4, left: 8 }}
        >
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="label"
            width={labelWidth}
            interval={compact ? undefined : 0}
            tick={compact ? { fontSize: 13, fill: '#374151' } : ({ x, y, payload }) => (
              <Text
                x={x}
                y={y}
                width={labelTextWidth}
                textAnchor="end"
                verticalAnchor="middle"
                lineHeight="1.2em"
                breakAll
                fill="#F9FAFB"
                style={{ fontSize: `${fontSize}px`, fontWeight: 600 }}
              >
                {payload.value}
              </Text>
            )}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            formatter={(value: number, _name: string, props: { payload?: { pct: number } }) => [
              `${value} 票 (${props.payload?.pct ?? 0}%)`,
              '作答數',
            ]}
            contentStyle={{ borderRadius: 8, fontSize: 14 }}
          />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={compact ? 28 : 40}>
            {data.map((_entry, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
            <LabelList
              dataKey="pct"
              position="right"
              formatter={(val: number) => `${val}%`}
              style={{ fontSize: compact ? 12 : fontSize, fontWeight: 600, fill: compact ? '#374151' : '#F9FAFB' }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className={`text-center mt-1 ${compact ? 'text-xs text-gray-500' : 'text-sm text-gray-400'}`}>
        共 {totalResponses} 人作答
      </p>
    </div>
  );
}
