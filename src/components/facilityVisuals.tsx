import { BookOpen, Dumbbell, Library, MonitorSmartphone, School, Snowflake } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { MAX_FACILITY_LEVEL } from '../game/constants';
import type { FacilityId, FacilityPerLevel } from '../game/types';

export interface FacilityTheme {
  icon: LucideIcon;
  /** カードの枠線・背景グラデーション */
  card: string;
  /** アイコン背景 */
  iconBox: string;
  /** レベルピップの色（bg-…） */
  accent: string;
  /** 強調テキスト色 */
  text: string;
}

/** facility ごとの見た目（Tailwind クラスは完全な文字列で指定すること） */
export const FACILITY_THEME: Record<FacilityId, FacilityTheme> = {
  building: {
    icon: School,
    card: 'border-sky-200/80 bg-gradient-to-br from-sky-100 via-cyan-50 to-emerald-50',
    iconBox: 'bg-gradient-to-br from-sky-500 to-blue-500 text-white shadow-sky-200',
    accent: 'bg-sky-500',
    text: 'text-sky-700',
  },
  library: {
    icon: Library,
    card: 'border-amber-200/80 bg-gradient-to-br from-amber-100 via-orange-50 to-white',
    iconBox: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-200',
    accent: 'bg-amber-500',
    text: 'text-amber-700',
  },
  study: {
    icon: BookOpen,
    card: 'border-emerald-200/80 bg-gradient-to-br from-emerald-100 via-teal-50 to-white',
    iconBox: 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-emerald-200',
    accent: 'bg-emerald-500',
    text: 'text-emerald-700',
  },
  ict: {
    icon: MonitorSmartphone,
    card: 'border-violet-200/80 bg-gradient-to-br from-violet-100 via-fuchsia-50 to-white',
    iconBox: 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-violet-200',
    accent: 'bg-violet-500',
    text: 'text-violet-700',
  },
  gym: {
    icon: Dumbbell,
    card: 'border-lime-200/80 bg-gradient-to-br from-lime-100 via-green-50 to-white',
    iconBox: 'bg-gradient-to-br from-lime-500 to-green-500 text-white shadow-lime-200',
    accent: 'bg-lime-600',
    text: 'text-lime-700',
  },
  aircon: {
    icon: Snowflake,
    card: 'border-cyan-200/80 bg-gradient-to-br from-cyan-100 via-sky-50 to-white',
    iconBox: 'bg-gradient-to-br from-cyan-400 to-sky-500 text-white shadow-cyan-200',
    accent: 'bg-cyan-500',
    text: 'text-cyan-700',
  },
};

function trimNumber(value: number, digits = 2): string {
  return Number(value.toFixed(digits)).toString();
}

function formatPct(value: number): string {
  return `+${trimNumber(value * 100, 2)}%`;
}

/** 施設を1Lv上げたときの効果を文章にする（ロジックの数値と表示をそろえるため定数から生成） */
export function formatFacilityPerLevel(per: FacilityPerLevel): string {
  const parts: string[] = [];
  if (per.ability) parts.push(`学習効率 ${formatPct(per.ability)}`);
  if (per.curriculum) parts.push(`進度 ${formatPct(per.curriculum)}`);
  if (per.mental) parts.push(`メンタル +${trimNumber(per.mental)}/週`);
  if (per.capacity) parts.push(`定員 +${per.capacity}人`);
  if (per.prestige) parts.push(`模試補正 +${trimNumber(per.prestige)}`);
  return parts.join('・');
}

export function LevelPips({
  level,
  activeClass,
  max = MAX_FACILITY_LEVEL,
}: {
  level: number;
  activeClass: string;
  max?: number;
}) {
  return (
    <div className="flex items-center gap-1" role="img" aria-label={`レベル ${level} / ${max}`}>
      {Array.from({ length: max }, (_, index) => (
        <span
          key={index}
          className={`h-1.5 w-2.5 rounded-full transition-colors sm:w-3.5 ${index < level ? activeClass : 'bg-slate-900/10'}`}
        />
      ))}
    </div>
  );
}
