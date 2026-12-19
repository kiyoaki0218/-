import { useEffect } from 'react';
import { CampusView } from './components/CampusView';
import { Dashboard } from './components/Dashboard';
import { Header } from './components/Header';
import { SidePanel } from './components/SidePanel';
import { Ticker } from './components/Ticker';
import { saveNotices } from './game/noticeStorage';
import { useGame } from './hooks/useGame';

export default function App() {
  const { state, actions } = useGame();

  // 速報が増えたときだけ保存する（nextTickerId はお知らせ追加のたびに増える）。
  // 別タブで開いた /notices.html がこの内容を読み取り、自動で更新される。
  useEffect(() => {
    saveNotices(state.ticker, state.schoolName);
  }, [state.nextTickerId, state.schoolName]);

  return (
    <div className="min-h-screen text-slate-800">
      <div className="mx-auto flex max-w-[1520px] flex-col gap-3 px-3 pb-8 pt-3 sm:gap-4 sm:px-5 sm:pt-5 lg:px-6">
        <Header state={state} onSpeedChange={actions.setSpeed} />

        <div className="sticky top-0 z-30 -mx-1 px-1 py-1">
          <Ticker items={state.ticker} />
        </div>

        <main className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_384px]">
          <CampusView state={state} />
          <SidePanel state={state} actions={actions} />
        </main>

        <Dashboard state={state} />

        <footer className="pb-1 text-center text-[11px] font-medium text-slate-400">
          青嵐学院 経営シミュレーター — 1年 = 12か月（各月4週）で時間が自動で進みます。
        </footer>
      </div>
    </div>
  );
}
