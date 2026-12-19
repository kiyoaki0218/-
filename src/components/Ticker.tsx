import { ExternalLink, Megaphone } from 'lucide-react';
import type { TickerItem } from '../game/types';
import { TONE_META } from './noticeTone';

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

        <div className="ticker-viewport relative min-w-0 flex-1 overflow-hidden py-2">
          {visible.length > 0 ? (
            <div key={signature} className="ticker-track" style={{ animationDuration: `${duration}s` }}>
              <TickerSequence items={visible} />
              <TickerSequence items={visible} hidden />
            </div>
          ) : (
            <p className="px-4 text-xs font-semibold text-slate-500">お知らせはまだありません。</p>
          )}
        </div>

        <a
          href="/notices.html"
          target="_blank"
          rel="noopener noreferrer"
          title="お知らせを別タブで開く"
          aria-label="お知らせを別タブで開く"
          className="relative z-10 flex shrink-0 items-center gap-1.5 border-l border-slate-100 bg-white px-2.5 text-[11px] font-extrabold text-indigo-600 transition hover:bg-indigo-50 sm:px-3"
        >
          <ExternalLink size={14} strokeWidth={2.6} />
          <span className="hidden sm:inline">お知らせ一覧</span>
        </a>
      </div>
    </div>
  );
}
