import { Award, Info, UserPlus } from 'lucide-react';
import {
  MAX_TEACHERS,
  MAX_TEACHER_QUALITY,
  TEACHER_BASE_SALARY_MONTHLY,
  TEACHER_HIRE_COST,
  TEACHER_QUALITY_ABILITY_PER_LEVEL,
  TEACHER_SALARY_PER_QUALITY,
} from '../../game/constants';
import { formatDecimal, formatMan } from '../../game/format';
import {
  getMonthlyFinance,
  getSchoolStats,
  getTeacherFactor,
  getTeacherQualityUpgradeCost,
} from '../../game/logic';
import type { GameState } from '../../game/types';
import type { GameActions } from '../../hooks/useGame';

function actionButtonClass(enabled: boolean): string {
  return `mt-2.5 w-full rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${
    enabled
      ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-200 hover:brightness-105 active:scale-[0.99]'
      : 'cursor-not-allowed bg-slate-200 text-slate-400'
  }`;
}

export function FacultyPanel({ state, actions }: { state: GameState; actions: GameActions }) {
  const stats = getSchoolStats(state);
  const teacher = getTeacherFactor(state);
  const finance = getMonthlyFinance(state);

  const count = state.teachers.count;
  const quality = state.teachers.quality;
  const salaryPerTeacher =
    TEACHER_BASE_SALARY_MONTHLY + (quality - 1) * TEACHER_SALARY_PER_QUALITY;

  const canHire = count < MAX_TEACHERS && state.funds >= TEACHER_HIRE_COST;
  const qualityCost = getTeacherQualityUpgradeCost(quality);
  const canUpgradeQuality = qualityCost !== null && state.funds >= qualityCost;
  const nextQualityFactor = 1 + quality * TEACHER_QUALITY_ABILITY_PER_LEVEL;

  const ratioStatus: 'good' | 'warn' | 'bad' =
    teacher.ratio <= 10 ? 'good' : teacher.ratio <= 15 ? 'warn' : 'bad';
  const ratioMeta = {
    good: {
      label: '十分',
      box: 'bg-emerald-50 text-emerald-700',
      badge: 'bg-emerald-100 text-emerald-700',
      message: '学力上昇率は十分に発揮されています。',
    },
    warn: {
      label: 'やや不足',
      box: 'bg-amber-50 text-amber-800',
      badge: 'bg-amber-100 text-amber-700',
      message: '生徒が増えてきました。採用を検討しましょう。',
    },
    bad: {
      label: '不足',
      box: 'bg-rose-50 text-rose-700',
      badge: 'bg-rose-100 text-rose-600',
      message: '教員が不足しています。学力上昇率が大きく下がっています。',
    },
  }[ratioStatus];

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium leading-relaxed text-slate-500">
        教員の数と質を強化します。人件費は毎月の支出に加わります。
      </p>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
          <p className="text-[10px] font-bold text-slate-400">教員数</p>
          <p className="mt-0.5 font-rounded text-lg font-extrabold leading-none text-slate-900">
            {count}
            <span className="ml-0.5 text-xs font-bold text-slate-500">人</span>
          </p>
          <p className="mt-1 text-[10px] font-semibold text-slate-400">上限 {MAX_TEACHERS}人</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
          <p className="text-[10px] font-bold text-slate-400">教員の質</p>
          <p className="mt-0.5 font-rounded text-lg font-extrabold leading-none text-indigo-600">
            Lv.{quality}
            <span className="ml-1 text-[10px] font-bold text-slate-400">/ {MAX_TEACHER_QUALITY}</span>
          </p>
          <p className="mt-1 text-[10px] font-semibold text-slate-400">
            学力上昇 ×{formatDecimal(teacher.qualityFactor, 2)}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
          <p className="text-[10px] font-bold text-slate-400">生徒 / 教員</p>
          <p className="mt-0.5 font-rounded text-lg font-extrabold leading-none text-slate-900">
            {formatDecimal(teacher.ratio, 1)}
            <span className="ml-0.5 text-xs font-bold text-slate-500">人</span>
          </p>
          <p className="mt-1 text-[10px] font-semibold text-slate-400">目安 9人以下</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
          <p className="text-[10px] font-bold text-slate-400">月額人件費</p>
          <p className="mt-0.5 font-rounded text-lg font-extrabold leading-none text-slate-900">
            {formatMan(finance.salaryCost)}
          </p>
          <p className="mt-1 text-[10px] font-semibold text-slate-400">
            1人あたり {formatMan(salaryPerTeacher)}
          </p>
        </div>
      </div>

      <div className={`rounded-2xl p-3 text-[11px] font-medium leading-relaxed ${ratioMeta.box}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-extrabold">
            在校生 {stats.totalStudents}人 / 教員 {count}人
          </span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${ratioMeta.badge}`}>
            {ratioMeta.label}
          </span>
        </div>
        <p className="mt-1">
          教員1人あたり {formatDecimal(teacher.ratio, 1)}人。{ratioMeta.message}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
        <div className="flex items-start gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-md shadow-sky-200">
            <UserPlus size={18} strokeWidth={2.3} />
          </span>
          <div>
            <p className="text-sm font-extrabold text-slate-800">教員を採用する</p>
            <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-slate-500">
              教員を1人増やし、生徒 / 教員比を改善します。月給が毎月の支出に加わります。
            </p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
          <span>採用費 {formatMan(TEACHER_HIRE_COST)}</span>
          <span>月給 +{formatMan(salaryPerTeacher)}</span>
        </div>
        <button
          type="button"
          onClick={actions.hireTeacher}
          disabled={!canHire}
          className={actionButtonClass(canHire)}
        >
          {count >= MAX_TEACHERS
            ? '教員数が上限に達しました'
            : canHire
              ? `教員を1名採用（${formatMan(TEACHER_HIRE_COST)}）`
              : `資金不足（${formatMan(TEACHER_HIRE_COST)}）`}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
        <div className="flex items-start gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-200">
            <Award size={18} strokeWidth={2.3} />
          </span>
          <div>
            <p className="text-sm font-extrabold text-slate-800">教員の質を高める</p>
            <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-slate-500">
              研修や研究環境を充実させ、学力上昇率を底上げします。質が上がると全教員の月給も上がります。
            </p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
          <span>{qualityCost !== null ? `研修費 ${formatMan(qualityCost)}` : '最大Lvです'}</span>
          <span>
            {qualityCost !== null
              ? `学力上昇 ×${formatDecimal(teacher.qualityFactor, 2)} → ×${formatDecimal(nextQualityFactor, 2)}`
              : `学力上昇 ×${formatDecimal(teacher.qualityFactor, 2)}`}
          </span>
        </div>
        <button
          type="button"
          onClick={actions.upgradeTeacherQuality}
          disabled={!canUpgradeQuality}
          className={actionButtonClass(canUpgradeQuality)}
        >
          {qualityCost === null
            ? '教員の質が最大Lvです'
            : canUpgradeQuality
              ? `質をLv.${quality + 1}へ強化（${formatMan(qualityCost)}）`
              : `資金不足（${formatMan(qualityCost)}）`}
        </button>
      </div>

      <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-[11px] font-medium leading-relaxed text-amber-800">
        <Info size={14} className="mt-0.5 shrink-0" />
        <p>
          教員1人あたりの生徒が9人を超えると、学力上昇率が少しずつ下がります。生徒が増えたら採用を検討しましょう。
        </p>
      </div>
    </div>
  );
}
