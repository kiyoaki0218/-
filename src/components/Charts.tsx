import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatYen } from '../game/format';
import type { HistoryPoint } from '../game/types';

interface TooltipPoint {
  label?: string;
  deviation?: number | null;
  ability?: number;
  funds?: number;
  students?: number;
}

interface TooltipEntry {
  payload?: TooltipPoint;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  mode: 'trend' | 'funds';
}

function ChartTooltip({ active, payload, label, mode }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;

  return (
    <div className="rounded-xl border border-slate-100 bg-white/95 px-3 py-2 shadow-card backdrop-blur">
      <p className="text-[11px] font-extrabold text-slate-500">{label}</p>
      {mode === 'trend' ? (
        <>
          <p className="mt-1 flex items-center justify-between gap-5 text-xs font-bold text-indigo-600">
            <span>偏差値</span>
            <span className="tabular-nums">{point?.deviation ?? '―'}</span>
          </p>
          <p className="mt-0.5 flex items-center justify-between gap-5 text-xs font-bold text-emerald-600">
            <span>平均学力</span>
            <span className="tabular-nums">{point?.ability !== undefined ? point.ability.toFixed(1) : '―'}</span>
          </p>
        </>
      ) : (
        <>
          <p className="mt-1 flex items-center justify-between gap-5 text-xs font-bold text-sky-600">
            <span>資金</span>
            <span className="tabular-nums">{point?.funds !== undefined ? formatYen(point.funds) : '―'}</span>
          </p>
          <p className="mt-0.5 flex items-center justify-between gap-5 text-[11px] font-semibold text-slate-500">
            <span>在校生</span>
            <span className="tabular-nums">{point?.students !== undefined ? `${point.students}人` : '―'}</span>
          </p>
        </>
      )}
    </div>
  );
}

const AXIS_TICK = { fontSize: 10, fill: '#94a3b8' };

export function Charts({ history }: { history: HistoryPoint[] }) {
  const trendData = history.map((point) => ({
    label: point.label,
    deviation: point.deviation,
    ability: Math.round(point.ability * 10) / 10,
  }));

  const fundsData = history.map((point) => ({
    label: point.label,
    funds: point.funds,
    fundsM: Math.round((point.funds / 1_000_000) * 100) / 100,
  }));

  const minFundsM = fundsData.length > 0 ? Math.min(...fundsData.map((point) => point.fundsM)) : 0;
  const fundsDomainMin = Math.min(0, Math.floor(minFundsM / 10) * 10);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="min-w-0 rounded-2xl border border-slate-100 bg-slate-50/60 p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-sm font-extrabold text-slate-800">偏差値・学力の推移</h4>
            <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-slate-500">
              偏差値は全国模試（年2回）の結果公表時に記録されます。
            </p>
          </div>
          <span className="hidden shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-extrabold text-slate-500 shadow-sm sm:inline">
            月次
          </span>
        </div>

        <div className="mt-2 h-[250px] w-full min-w-0 sm:h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
                minTickGap={24}
                tickMargin={8}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[30, 80]}
                ticks={[30, 40, 50, 60, 70, 80]}
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={false}
                width={40}
              />
              <Tooltip content={<ChartTooltip mode="trend" />} cursor={{ stroke: '#cbd5e1', strokeDasharray: '4 4' }} />
              <Legend
                verticalAlign="top"
                align="right"
                height={28}
                iconType="circle"
                wrapperStyle={{ fontSize: 11, fontWeight: 700 }}
              />
              <ReferenceLine y={50} stroke="#cbd5e1" strokeDasharray="5 5" />
              <Line
                type="monotone"
                dataKey="deviation"
                name="偏差値"
                stroke="#6366f1"
                strokeWidth={3}
                dot={{ r: 3, fill: '#6366f1', strokeWidth: 0 }}
                activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff' }}
                connectNulls={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="ability"
                name="平均学力"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 2.5, fill: '#10b981', strokeWidth: 0 }}
                activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff' }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="min-w-0 rounded-2xl border border-slate-100 bg-slate-50/60 p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-sm font-extrabold text-slate-800">資金の推移</h4>
            <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-slate-500">
              月末時点の資金残高です。補助金や設備投資も反映されます。
            </p>
          </div>
          <span className="hidden shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-extrabold text-slate-500 shadow-sm sm:inline">
            単位: 百万円
          </span>
        </div>

        <div className="mt-2 h-[250px] w-full min-w-0 sm:h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={fundsData} margin={{ top: 4, right: 8, left: -14, bottom: 0 }}>
              <defs>
                <linearGradient id="fundsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
                minTickGap={24}
                tickMargin={8}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[fundsDomainMin, 'auto']}
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={false}
                width={40}
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip content={<ChartTooltip mode="funds" />} cursor={{ stroke: '#cbd5e1', strokeDasharray: '4 4' }} />
              <ReferenceLine y={0} stroke="#fb7185" strokeDasharray="4 4" />
              <Area
                type="monotone"
                dataKey="fundsM"
                name="資金"
                stroke="#0ea5e9"
                strokeWidth={3}
                fill="url(#fundsFill)"
                dot={false}
                activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff' }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
