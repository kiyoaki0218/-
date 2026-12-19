import { GRADE_META } from '../game/constants';
import { formatDecimal } from '../game/format';
import type { GradeKey, GradeState } from '../game/types';

function ProgressBar({
  label,
  value,
  display,
  barClass,
  textClass,
}: {
  label: string;
  value: number;
  display: string;
  barClass: string;
  textClass: string;
}) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
        <span className="text-slate-500">{label}</span>
        <span className={`tabular-nums ${textClass}`}>{display}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200/70">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${barClass}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

export function GradeCard({ gradeKey, grade }: { gradeKey: GradeKey; grade: GradeState }) {
  const meta = GRADE_META[gradeKey];
  const stageBadge =
    meta.stage === 'junior' ? 'bg-sky-100 text-sky-700' : 'bg-violet-100 text-violet-700';

  if (grade.students <= 0) {
    return (
      <div className="flex min-h-[170px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-4 text-center">
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold opacity-60 ${stageBadge}`}>
          {meta.label}
        </span>
        <p className="mt-2 text-xs font-bold text-slate-400">未設置</p>
        <p className="mt-0.5 text-[10px] font-medium text-slate-400">進級・入学で生徒が在籍します</p>
      </div>
    );
  }

  const mentalBar =
    grade.mental >= 65
      ? 'bg-emerald-400'
      : grade.mental >= 45
        ? 'bg-amber-400'
        : 'bg-rose-400';
  const mentalText =
    grade.mental >= 65
      ? 'text-emerald-600'
      : grade.mental >= 45
        ? 'text-amber-600'
        : 'text-rose-500';

  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${stageBadge}`}>{meta.label}</span>
          <span className="text-xs font-bold text-slate-500">{grade.students}人</span>
        </div>
        <span className="text-[10px] font-bold text-slate-400">平均値</span>
      </div>

      <div className="mt-3 space-y-2.5">
        <ProgressBar
          label="平均学力"
          value={grade.ability}
          display={formatDecimal(grade.ability)}
          barClass="bg-gradient-to-r from-indigo-400 to-violet-500"
          textClass="text-indigo-600"
        />
        <ProgressBar
          label="メンタル"
          value={grade.mental}
          display={formatDecimal(grade.mental)}
          barClass={mentalBar}
          textClass={mentalText}
        />
        <ProgressBar
          label="カリキュラム進捗"
          value={grade.curriculum}
          display={`${Math.round(grade.curriculum)}%`}
          barClass="bg-gradient-to-r from-sky-400 to-cyan-400"
          textClass="text-sky-600"
        />
      </div>
    </div>
  );
}
