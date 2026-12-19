import type { ReactNode } from 'react';
import {
  CalendarDays,
  ChevronsRight,
  FastForward,
  Pause,
  Play,
  School,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { GRADE_KEYS, GRADE_META, SPEED_OPTIONS } from '../game/constants';
import { formatDecimal, formatMan, formatYen } from '../game/format';
import { formatDateLabel, getMonthlyFinance, getTotalStudents } from '../game/logic';
import type { GameState, Speed } from '../game/types';

const SPEED_ICONS: Record<Speed, LucideIcon> = {
  0: Pause,
  1: Play,
  2: FastForward,
  4: ChevronsRight,
};

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  sub: ReactNode;
  iconClass: string;
  valueClass?: string;
  subClass?: string;
  className?: string;
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  iconClass,
  valueClass = 'text-slate-900',
  subClass = 'text-slate-500',
  className = '',
}: StatCardProps) {
  return (
    <div className={`flex items-center gap-2.5 rounded-2xl bg-slate-50/80 px-2.5 py-2.5 ring-1 ring-slate-100 sm:gap-3 sm:px-3 ${className}`}>
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl sm:h-9 sm:w-9 ${iconClass}`}>
        <Icon size={17} strokeWidth={2.4} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold tracking-wide text-slate-400">{label}</p>
        <p className={`font-rounded text-[15px] font-extrabold leading-tight tabular-nums sm:text-lg ${valueClass}`}>{value}</p>
        <p className={`mt-0.5 text-[10px] font-semibold leading-snug ${subClass}`}>{sub}</p>
      </div>
    </div>
  );
}

export function Header({
  state,
  onSpeedChange,
}: {
  state: GameState;
  onSpeedChange: (speed: Speed) => void;
}) {
  const totalStudents = getTotalStudents(state);
  const finance = getMonthlyFinance(state);
  const activeGrades = GRADE_KEYS.filter((key) => state.grades[key].students > 0).map(
    (key) => `${GRADE_META[key].label} ${state.grades[key].students}人`,
  );
  const BalanceIcon = finance.balance >= 0 ? TrendingUp : TrendingDown;
  const isPaused = state.speed === 0;

  return (
    <header className="rounded-3xl bg-white/85 p-4 shadow-soft ring-1 ring-white/70 backdrop-blur sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-200 sm:h-14 sm:w-14">
            <School size={27} strokeWidth={2.3} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-rounded text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {state.schoolName}
              </h1>
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-600">新設校</span>
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-600">中高一貫</span>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-slate-500 sm:text-sm">
              無名の新設校を、日本一の進学校へ。中高一貫進学校 経営シミュレーター
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 sm:items-end">
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400">
            <span>時間の進み方</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                isPaused ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {isPaused ? '一時停止中' : `${state.speed}x で進行中`}
            </span>
          </div>
          <div
            className="flex flex-wrap items-center gap-1 rounded-2xl bg-slate-100/90 p-1"
            role="group"
            aria-label="時間の進み方"
          >
            {SPEED_OPTIONS.map((option) => {
              const Icon = SPEED_ICONS[option.value];
              const active = state.speed === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onSpeedChange(option.value)}
                  aria-pressed={active}
                  title={option.value === 0 ? '一時停止' : `${option.value}倍速で進める`}
                  className={`flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-extrabold transition sm:px-3 sm:text-sm ${
                    active
                      ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-200'
                      : 'text-slate-500 hover:bg-white hover:text-slate-800'
                  }`}
                >
                  <Icon
                    size={15}
                    strokeWidth={2.6}
                    fill={active && option.value !== 4 ? 'currentColor' : 'none'}
                  />
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
        <StatCard
          icon={CalendarDays}
          label="現在"
          value={formatDateLabel(state.year, state.month, state.week)}
          sub={isPaused ? '一時停止中' : `${state.speed}x で進行中`}
          iconClass="bg-indigo-100 text-indigo-600"
          className="col-span-2 sm:col-span-1"
        />
        <StatCard
          icon={Wallet}
          label="資金"
          value={formatYen(state.funds)}
          sub={
            <span className="inline-flex items-center gap-1">
              <BalanceIcon size={11} strokeWidth={2.8} />
              月収支 {formatMan(finance.balance, { sign: true })}
            </span>
          }
          iconClass="bg-emerald-100 text-emerald-600"
          valueClass={state.funds < 0 ? 'text-rose-600' : 'text-slate-900'}
          subClass={finance.balance >= 0 ? 'text-emerald-600' : 'text-rose-500'}
        />
        <StatCard
          icon={Users}
          label="生徒数"
          value={`${totalStudents}人`}
          sub={activeGrades.length > 0 ? activeGrades.join('・') : '在籍なし'}
          iconClass="bg-sky-100 text-sky-600"
        />
        <StatCard
          icon={Target}
          label="学校偏差値"
          value={
            state.deviation === null ? (
              '―'
            ) : (
              <span key={state.deviation} className="inline-block animate-value-pop">
                {state.deviation}
              </span>
            )
          }
          sub={
            state.deviation === null
              ? '観測不明（模試未実施）'
              : `第${state.mockCount}回 全国模試 / 最高 ${state.bestDeviation}`
          }
          iconClass="bg-fuchsia-100 text-fuchsia-600"
          valueClass={state.deviation === null ? 'text-slate-400' : 'text-fuchsia-600'}
        />
        <StatCard
          icon={Star}
          label="評判・知名度"
          value={`知名度 ${formatDecimal(state.awareness)}`}
          sub={`評判 ${formatDecimal(state.reputation)} / 100`}
          iconClass="bg-amber-100 text-amber-600"
        />
      </div>
    </header>
  );
}
