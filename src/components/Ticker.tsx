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
import type { TickerItem, TickerTone } from '../game/types';

const TONE_META: Record<TickerTone, { label: string; icon: LucideIcon; pill: string; text: string }> = {
  info: { label: 'お知らせ', icon: Megaphone, pill: 'bg-slate-100 text-slate-600', text: 'text-slate-700' },
  good: { label: 'ニュース', icon: Sparkles, pill: 'bg-emerald-100 text-emerald-700', text: 'text-emerald-800' },
  growth: { label: '成長', icon: TrendingUp, pill: 'bg-sky-100 text-sky-700', text: 'text-sky-800' },
  warn: { label: '注意', icon: TriangleAlert, pill: 'bg-rose-100 text-rose-600', text: 'text-rose-700' },
  exam: { label: '模試', icon: ClipboardList, pill: 'bg-indigo-100 text-indigo-700', text: 'text-indigo-800' },
  milestone: { label: '目標達成', icon: Trophy, pill: 'bg-amber-100 text-amber-700', text: 'text-amber-800' },
  money: { label: '収支', icon: Wallet, pill: 'bg-teal-100 text-teal-700', text: 'text-teal-800' },
};

function TickerSequence({ items, hidden = false }: { items: TickerItem[]; hidden?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-7 pr-7" aria-hidden={hidden ? true : undefined}>
      {items.map((item) => {
        const meta = TONE_META[item.tone];
        const Icon = meta.icon;
        return (
          <span
            key={item.id}
            className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-bold sm:text-[13px]"
          >
            <span
              className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-[10px] font-extrabold ${meta.pill}`}
            >
              <Icon size={12} strokeWidth={2.6} />
              {meta.label}
            </span>
            <span className={meta.text}>{item.text}</span>
            <span className="ml-1 text-[8px] text-slate-300">●</span>
          </span>
        );
      })}
    </div>
  );
}

/** イベントやマイルストーン達成を流し続ける速報ティッカー */
export function Ticker({ items }: { items: TickerItem[] }) {
  const visible = items.slice(0, 6);
  const signature = visible.map((item) => item.id).join('-');
  const duration = Math.max(30, visible.length * 9);

  return (
    <div className="overflow-hidden rounded-2xl bg-white/90 shadow-card ring-1 ring-white/70 backdrop-blur">
      <div className="flex items-stretch">
        <div className="z-10 flex shrink-0 items-center gap-1.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-3 py-2.5 text-[11px] font-extrabold tracking-wider text-white sm:gap-2 sm:px-4 sm:text-xs">
          <Megaphone size={15} className="shrink-0" />
          <span className="hidden sm:inline">速報ティッカー</span>
          <span className="sm:hidden">速報</span>
        </div>
        <div className="ticker-viewport relative flex-1 overflow-hidden py-2">
          {visible.length > 0 ? (
            <div key={signature} className="ticker-track" style={{ animationDuration: `${duration}s` }}>
              <TickerSequence items={visible} />
              <TickerSequence items={visible} hidden />
            </div>
          ) : (
            <p className="px-4 text-xs font-semibold text-slate-500">お知らせはまだありません。</p>
          )}
        </div>
      </div>
    </div>
  );
}
