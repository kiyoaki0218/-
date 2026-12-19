import { CheckCircle2, Circle } from 'lucide-react';
import { formatMan } from '../../game/format';
import { MILESTONES } from '../../game/milestones';
import type { GameState } from '../../game/types';

export function MilestonesPanel({ state }: { state: GameState }) {
  const achievedCount = MILESTONES.filter((milestone) =>
    state.achievedMilestones.includes(milestone.id),
  ).length;
  const progress = (achievedCount / MILESTONES.length) * 100;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-3.5 ring-1 ring-amber-100">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-amber-700">達成状況</p>
          <p className="font-rounded text-lg font-extrabold leading-none text-slate-900">
            {achievedCount}
            <span className="ml-1 text-xs font-bold text-slate-500">/ {MILESTONES.length}</span>
          </p>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/80">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-[width] duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] font-medium text-slate-500">
          達成すると補助金が入り、資金が増えます。
        </p>
      </div>

      <div className="space-y-2">
        {MILESTONES.map((milestone) => {
          const done = state.achievedMilestones.includes(milestone.id);
          return (
            <div
              key={milestone.id}
              className={`flex items-start gap-2.5 rounded-2xl border p-3 transition ${
                done ? 'border-emerald-100 bg-emerald-50/70' : 'border-slate-100 bg-slate-50/70'
              }`}
            >
              {done ? (
                <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-emerald-500" />
              ) : (
                <Circle size={19} className="mt-0.5 shrink-0 text-slate-300" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={`text-xs font-extrabold leading-snug sm:text-[13px] ${
                      done ? 'text-emerald-800' : 'text-slate-700'
                    }`}
                  >
                    {milestone.title}
                  </p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      done ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-500'
                    }`}
                  >
                    {done ? '達成' : `+${formatMan(milestone.reward)}`}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-slate-500">
                  {milestone.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
