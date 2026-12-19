import { useEffect, useState } from 'react';
import { ArrowLeft, BellRing, Inbox, Megaphone } from 'lucide-react';
import { TONE_META } from '../components/noticeTone';
import { loadNotices, NOTICES_STORAGE_KEY, type StoredNotices } from '../game/noticeStorage';

/**
 * お知らせ一覧の専用ページ（/notices.html）。
 * ゲーム画面とは別タブで開き、localStorage 経由で速報を自動同期する。
 */
export function NoticesPage() {
  const [data, setData] = useState<StoredNotices | null>(() => loadNotices());

  useEffect(() => {
    const sync = () => setData(loadNotices());

    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === NOTICES_STORAGE_KEY) sync();
    };

    window.addEventListener('storage', onStorage);
    // storage イベントが届かない環境でも更新されるように定期確認も行う
    const timer = window.setInterval(sync, 2000);
    sync();

    return () => {
      window.removeEventListener('storage', onStorage);
      window.clearInterval(timer);
    };
  }, []);

  const items = [...(data?.items ?? [])].sort((a, b) => b.id - a.id);
  const schoolName = data?.schoolName || '青嵐学院';

  return (
    <div className="min-h-screen text-slate-800">
      <div className="mx-auto max-w-3xl px-3 py-4 sm:px-5 sm:py-8">
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-5 text-white shadow-soft sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-8 h-44 w-44 rounded-full bg-fuchsia-300/25 blur-2xl" />

          <div className="relative flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25">
                <BellRing size={24} strokeWidth={2.3} />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-white/70">
                  Notice Board
                </p>
                <h1 className="font-rounded text-2xl font-extrabold sm:text-3xl">お知らせ</h1>
                <p className="mt-0.5 text-xs font-semibold text-white/80">
                  {schoolName} 経営シミュレーター
                </p>
              </div>
            </div>
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-xs font-extrabold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/25"
            >
              <ArrowLeft size={14} strokeWidth={2.6} />
              ゲーム画面へ
            </a>
          </div>

          <div className="relative mt-4 flex flex-wrap items-center gap-2 text-[11px] font-bold text-white/85">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 ring-1 ring-white/20">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
              自動更新中
            </span>
            <span>別タブで動いているゲームの速報を、ここに自動で反映します。</span>
          </div>
        </header>

        <main className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h2 className="flex items-center gap-2 font-rounded text-lg font-extrabold text-slate-900">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-100 text-indigo-600">
                <Megaphone size={16} strokeWidth={2.5} />
              </span>
              速報一覧
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-extrabold text-indigo-600">
                {items.length}件
              </span>
            </h2>
            <p className="text-[11px] font-semibold text-slate-400">新しいお知らせから順に表示しています</p>
          </div>

          {items.length > 0 ? (
            <div className="space-y-2.5">
              {items.map((item, index) => {
                const meta = TONE_META[item.tone];
                const Icon = meta.icon;
                return (
                  <article
                    key={item.id}
                    className="flex items-start gap-3 rounded-2xl bg-white/95 p-4 shadow-card ring-1 ring-white/70 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${meta.iconBox}`}
                    >
                      <Icon size={19} strokeWidth={2.4} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${meta.pill}`}
                        >
                          <Icon size={11} strokeWidth={2.6} />
                          {meta.label}
                        </span>
                        {index === 0 && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-extrabold text-rose-600">
                            最新
                          </span>
                        )}
                      </div>
                      <p className={`mt-1.5 text-sm font-bold leading-relaxed ${meta.text}`}>
                        {item.text}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-indigo-200 bg-white/70 px-4 py-14 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-400">
                <Inbox size={26} strokeWidth={2.2} />
              </span>
              <p className="mt-3 font-rounded text-base font-extrabold text-slate-700">
                まだお知らせはありません
              </p>
              <p className="mt-1 max-w-sm text-xs font-medium leading-relaxed text-slate-500">
                ゲーム画面を開いて時間を進めると、模試の結果やマイルストーン達成などの速報がここに表示されます。
              </p>
              <a
                href="/"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-indigo-200 transition hover:brightness-105"
              >
                <ArrowLeft size={14} strokeWidth={2.6} />
                ゲーム画面を開く
              </a>
            </div>
          )}
        </main>

        <footer className="mt-5 text-center text-[11px] font-medium text-slate-400">
          {schoolName} 経営シミュレーター — お知らせタブ
        </footer>
      </div>
    </div>
  );
}
