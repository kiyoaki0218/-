import { Info, MapPin, Megaphone, Share2, Star } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AWARENESS_MONTHLY_DECAY, PR_ACTIONS } from '../../game/constants';
import { formatDecimal, formatMan } from '../../game/format';
import { predictNextIntake } from '../../game/logic';
import type { GameState, PrActionId } from '../../game/types';
import type { GameActions } from '../../hooks/useGame';

const PR_ICONS: Record<PrActionId, LucideIcon> = {
  briefing: Megaphone,
  sns: Share2,
  local: MapPin,
};

export function PublicRelationsPanel({ state, actions }: { state: GameState; actions: GameActions }) {
  const prediction = predictNextIntake(state);
  const fillRate = Math.min(100, (prediction.juniors / prediction.capacity) * 100);

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium leading-relaxed text-slate-500">
        説明会やSNS広報で知名度と評判を高めます。翌年4月の入学者数と新入生の初期学力に影響します。
      </p>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-fuchsia-50 p-3 ring-1 ring-fuchsia-100">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-fuchsia-600">
            <Megaphone size={13} strokeWidth={2.5} />
            知名度
          </div>
          <p className="mt-1 font-rounded text-2xl font-extrabold leading-none text-slate-900">
            {formatDecimal(state.awareness)}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-pink-500 transition-[width] duration-500"
              style={{ width: `${Math.min(100, state.awareness)}%` }}
            />
          </div>
        </div>
        <div className="rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-100">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-amber-600">
            <Star size={13} strokeWidth={2.5} />
            評判
          </div>
          <p className="mt-1 font-rounded text-2xl font-extrabold leading-none text-slate-900">
            {formatDecimal(state.reputation)}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-[width] duration-500"
              style={{ width: `${Math.min(100, state.reputation)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-fuchsia-50 to-indigo-50 p-3.5 ring-1 ring-fuchsia-100">
        <p className="text-[11px] font-extrabold text-fuchsia-600">翌年4月の中学1年 入学予測</p>
        <p className="mt-0.5 font-rounded text-2xl font-extrabold text-slate-900">
          約 {prediction.juniors}
          <span className="ml-1 text-sm font-bold text-slate-500">人</span>
        </p>
        <p className="text-[11px] font-semibold text-slate-500">
          定員 {prediction.capacity}人 / 需要係数 {formatDecimal(prediction.demand, 2)}
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/80">
          <div
            className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-indigo-500 transition-[width] duration-500"
            style={{ width: `${fillRate}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] font-medium leading-relaxed text-slate-500">
          知名度と評判が上がるほど入学者が増え、新入生の初期学力も高まります。予測が定員に近づいたら、校舎の強化で受け入れ枠を広げましょう。
        </p>
      </div>

      <div className="space-y-2.5">
        {PR_ACTIONS.map((spec) => {
          const Icon = PR_ICONS[spec.id];
          const affordable = state.funds >= spec.cost;
          return (
            <div key={spec.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
              <div className="flex items-start gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-500 text-white shadow-md shadow-fuchsia-200">
                  <Icon size={18} strokeWidth={2.3} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-slate-800">{spec.name}</p>
                  <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-slate-500">
                    {spec.description}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
                <span className="rounded-full bg-fuchsia-100 px-2 py-0.5 text-fuchsia-700">
                  知名度 +{spec.awareness.toFixed(1)}
                </span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-700">
                  評判 +{spec.reputation.toFixed(1)}
                </span>
                <span className="ml-auto text-slate-500">{formatMan(spec.cost)}</span>
              </div>
              <button
                type="button"
                onClick={() => actions.runPR(spec.id)}
                disabled={!affordable}
                className={`mt-2.5 w-full rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${
                  affordable
                    ? 'bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white shadow-md shadow-fuchsia-200 hover:brightness-105 active:scale-[0.99]'
                    : 'cursor-not-allowed bg-slate-200 text-slate-400'
                }`}
              >
                {affordable ? `実施する（${formatMan(spec.cost)}）` : `資金不足（${formatMan(spec.cost)}）`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-[11px] font-medium leading-relaxed text-amber-800">
        <Info size={14} className="mt-0.5 shrink-0" />
        <p>
          知名度は毎月 {formatDecimal(AWARENESS_MONTHLY_DECAY)} ずつ自然に下がります。こまめな広報で維持・向上させましょう。
        </p>
      </div>
    </div>
  );
}
