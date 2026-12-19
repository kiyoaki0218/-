import { useState } from 'react';
import { Building2, Megaphone, SlidersHorizontal, Trophy, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { GameState } from '../game/types';
import type { GameActions } from '../hooks/useGame';
import { FacilitiesPanel } from './panels/FacilitiesPanel';
import { FacultyPanel } from './panels/FacultyPanel';
import { MilestonesPanel } from './panels/MilestonesPanel';
import { PolicyPanel } from './panels/PolicyPanel';
import { PublicRelationsPanel } from './panels/PublicRelationsPanel';

type TabId = 'policy' | 'facilities' | 'faculty' | 'pr' | 'milestones';

const TABS: Array<{ id: TabId; label: string; icon: LucideIcon }> = [
  { id: 'policy', label: '方針', icon: SlidersHorizontal },
  { id: 'facilities', label: '設備', icon: Building2 },
  { id: 'faculty', label: '教員', icon: Users },
  { id: 'pr', label: '広報', icon: Megaphone },
  { id: 'milestones', label: '目標', icon: Trophy },
];

export function SidePanel({ state, actions }: { state: GameState; actions: GameActions }) {
  const [activeTab, setActiveTab] = useState<TabId>('policy');

  return (
    <aside className="flex flex-col overflow-hidden rounded-3xl bg-white/95 shadow-soft ring-1 ring-white/70 backdrop-blur xl:sticky xl:top-[68px] xl:max-h-[calc(100vh-5.25rem)]">
      <div className="border-b border-slate-100 px-4 pb-3 pt-4 sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-fuchsia-500">Management</p>
            <h2 className="font-rounded text-lg font-extrabold text-slate-900">経営メニュー</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-600">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            いつでも介入OK
          </span>
        </div>

        <div
          className="mt-3 grid grid-cols-5 gap-1 rounded-2xl bg-slate-100 p-1"
          role="tablist"
          aria-label="経営メニュー"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-extrabold transition sm:text-[11px] ${
                  selected
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-500 hover:bg-white/60 hover:text-slate-700'
                }`}
              >
                <Icon size={16} strokeWidth={selected ? 2.6 : 2.2} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="soft-scrollbar min-h-0 flex-1 overflow-y-auto p-4 sm:p-5" role="tabpanel">
        {activeTab === 'policy' && <PolicyPanel state={state} actions={actions} />}
        {activeTab === 'facilities' && <FacilitiesPanel state={state} actions={actions} />}
        {activeTab === 'faculty' && <FacultyPanel state={state} actions={actions} />}
        {activeTab === 'pr' && <PublicRelationsPanel state={state} actions={actions} />}
        {activeTab === 'milestones' && <MilestonesPanel state={state} />}
      </div>
    </aside>
  );
}
