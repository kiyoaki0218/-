import {
  ClipboardList,
  Megaphone,
  Sparkles,
  TrendingUp,
  TriangleAlert,
  Trophy,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { TickerTone } from '../game/types';

export interface ToneMeta {
  label: string;
  icon: LucideIcon;
  /** ティッカー内の小さなラベル用 */
  pill: string;
  /** 本文の文字色 */
  text: string;
  /** お知らせ一覧のアイコン背景 */
  iconBox: string;
}

/** 速報ティッカーとお知らせ一覧で共通のトーン定義 */
export const TONE_META: Record<TickerTone, ToneMeta> = {
  info: {
    label: 'お知らせ',
    icon: Megaphone,
    pill: 'bg-slate-100 text-slate-600',
    text: 'text-slate-700',
    iconBox: 'bg-slate-100 text-slate-600',
  },
  good: {
    label: 'ニュース',
    icon: Sparkles,
    pill: 'bg-emerald-100 text-emerald-700',
    text: 'text-emerald-800',
    iconBox: 'bg-emerald-100 text-emerald-600',
  },
  growth: {
    label: '成長',
    icon: TrendingUp,
    pill: 'bg-sky-100 text-sky-700',
    text: 'text-sky-800',
    iconBox: 'bg-sky-100 text-sky-600',
  },
  warn: {
    label: '注意',
    icon: TriangleAlert,
    pill: 'bg-rose-100 text-rose-600',
    text: 'text-rose-700',
    iconBox: 'bg-rose-100 text-rose-600',
  },
  exam: {
    label: '模試',
    icon: ClipboardList,
    pill: 'bg-indigo-100 text-indigo-700',
    text: 'text-indigo-800',
    iconBox: 'bg-indigo-100 text-indigo-600',
  },
  milestone: {
    label: '目標達成',
    icon: Trophy,
    pill: 'bg-amber-100 text-amber-700',
    text: 'text-amber-800',
    iconBox: 'bg-amber-100 text-amber-600',
  },
  money: {
    label: '収支',
    icon: Wallet,
    pill: 'bg-teal-100 text-teal-700',
    text: 'text-teal-800',
    iconBox: 'bg-teal-100 text-teal-600',
  },
};
