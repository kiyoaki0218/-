import { Activity, Coins, TrendingDown, TrendingUp, Users, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  GRADE_KEYS,
  SUBSIDY_PER_STUDENT_MONTHLY,
  TUITION_PER_STUDENT_MONTHLY,
} from '../game/constants';
import { formatMan } from '../game/format';
import { formatDateLabel, getMonthlyFinance, getTotalStudents } from '../game/logic';
import type { GameState } from '../game/types';
import { Charts } from './Charts';
import { GradeCard } from './GradeCard';

function FinanceTile({
  icon: Icon,
  label,
  value,
  sub,
  iconClass,
  valueClass = 'text-slate-900',
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub: string;
  iconClass: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-slate-50/80 p-3 ring-1 ring-slate-100">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${iconClass}`}>
        <Icon size={18} strokeWidth={2.4} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold tracking-wide text-slate-400">{label}</p>
        <p className={`font-rounded text-lg font-extrabold leading-tight tabular-nums sm:text-xl ${valueClass}`}>
          {value}
        </p>
        <p className="mt-0.5 text-[10px] font-semibold leading-snug text-slate-500">{sub}</p>
      </div>
    </div>
  );
}

export function Dashboard({ state }: { state: GameState }) {
  const finance = getMonthlyFinance(state);
  const totalStudents = getTotalStudents(state);
  const isSurplus = finance.balance >= 0;
  const BalanceIcon = isSurplus ? TrendingUp : TrendingDown;

  return (
    <section className="rounded-3xl bg-white/90 p-4 shadow-soft ring-1 ring-white/70 backdrop-blur sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-emerald-500">Live Dashboard</p>
          <h2 className="mt-0.5 flex items-center gap-2 font-rounded text-xl font-extrabold text-slate-900 sm:text-2xl">
            <Activity size={22} className="text-emerald-500" />
            リアルタイム・ダッシュボード
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
            学年別の様子と、学校全体の推移を確認できます。
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-extrabold text-slate-500">
          {formatDateLabel(state.year, state.month, state.week)} 時点
        </span>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        <FinanceTile
          icon={Coins}
          label="学費・補助金収入"
          value={formatMan(finance.revenue)}
          sub={`生徒 ${totalStudents}人 × ${formatMan(TUITION_PER_STUDENT_MONTHLY + SUBSIDY_PER_STUDENT_MONTHLY)}/月`}
          iconClass="bg-sky-100 text-sky-600"
        />
        <FinanceTile
          icon={Users}
          label="人件費"
          value={formatMan(finance.salaryCost)}
          sub={`教員 ${state.teachers.count}人（質 Lv.${state.teachers.quality}）`}
          iconClass="bg-violet-100 text-violet-600"
        />
        <FinanceTile
          icon={Wallet}
          label="維持・運営費"
          value={formatMan(finance.baseCost + finance.facilityCost)}
          sub={`基本 ${formatMan(finance.baseCost)} + 施設 ${formatMan(finance.facilityCost)}`}
          iconClass="bg-amber-100 text-amber-600"
        />
        <FinanceTile
          icon={BalanceIcon}
          label="月間収支"
          value={formatMan(finance.balance, { sign: true })}
          sub={isSurplus ? '黒字：運営は安定しています' : '赤字：支出を見直しましょう'}
          iconClass={isSurplus ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}
          valueClass={isSurplus ? 'text-emerald-600' : 'text-rose-600'}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-100 text-indigo-600">
          <Users size={15} strokeWidth={2.5} />
        </span>
        <h3 className="font-rounded text-base font-extrabold text-slate-800">学年別の状況</h3>
        <span className="text-[11px] font-semibold text-slate-400">
          平均学力 / メンタル / カリキュラム進捗
        </span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {GRADE_KEYS.map((key) => (
          <GradeCard key={key} gradeKey={key} grade={state.grades[key]} />
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-100 text-emerald-600">
          <TrendingUp size={15} strokeWidth={2.5} />
        </span>
        <h3 className="font-rounded text-base font-extrabold text-slate-800">推移グラフ</h3>
        <span className="text-[11px] font-semibold text-slate-400">月ごとの記録</span>
      </div>
      <div className="mt-3">
        <Charts history={state.history} />
      </div>
    </section>
  );
}
