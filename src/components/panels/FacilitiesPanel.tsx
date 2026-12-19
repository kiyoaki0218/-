import { Building2, Info } from 'lucide-react';
import { FACILITY_MAINTENANCE_PER_LEVEL, FACILITY_ORDER, FACILITY_SPECS } from '../../game/constants';
import { formatMan } from '../../game/format';
import { getFacilityEffects, getFacilityUpgradeCost } from '../../game/logic';
import type { GameState } from '../../game/types';
import type { GameActions } from '../../hooks/useGame';
import { FACILITY_THEME, LevelPips, formatFacilityPerLevel } from '../facilityVisuals';

export function FacilitiesPanel({ state, actions }: { state: GameState; actions: GameActions }) {
  const effects = getFacilityEffects(state);

  const summary = [
    { label: '学習効率', value: `+${((effects.abilityMult - 1) * 100).toFixed(1)}%` },
    { label: '進度', value: `+${((effects.curriculumMult - 1) * 100).toFixed(1)}%` },
    { label: 'メンタル', value: `+${Number(effects.mentalPerWeek.toFixed(2))}/週` },
    { label: '定員 / 学年', value: `${effects.capacityPerGrade}人` },
  ];

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium leading-relaxed text-slate-500">
        施設を強化すると、学習効率・メンタル・定員が上がります。維持費も増えるので計画を立てましょう。
      </p>

      <div className="grid grid-cols-2 gap-2">
        {summary.map((item) => (
          <div key={item.label} className="rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-100">
            <p className="text-[10px] font-bold text-slate-400">{item.label}</p>
            <p className="mt-0.5 font-rounded text-sm font-extrabold tabular-nums text-slate-800">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2.5">
        {FACILITY_ORDER.map((id) => {
          const spec = FACILITY_SPECS[id];
          const level = state.facilities[id].level;
          const theme = FACILITY_THEME[id];
          const Icon = theme.icon;
          const cost = getFacilityUpgradeCost(id, level);
          const affordable = cost !== null && state.funds >= cost;
          const nextEffect = formatFacilityPerLevel(spec.perLevel);

          return (
            <div key={id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3">
              <div className="flex items-start gap-2.5">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl shadow-md ${theme.iconBox}`}>
                  <Icon size={18} strokeWidth={2.3} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-slate-800">
                      {spec.name}
                      <span className="ml-1.5 text-[11px] font-extrabold text-indigo-500">Lv.{level}</span>
                    </p>
                    <span className="shrink-0 text-[10px] font-bold text-slate-400">
                      維持費 +{formatMan(FACILITY_MAINTENANCE_PER_LEVEL)}/月
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-slate-500">
                    {cost !== null ? `次のLvで ${nextEffect}` : '最大レベルに到達しました'}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 flex items-end justify-between gap-2">
                <div>
                  <LevelPips level={level} activeClass={theme.accent} />
                  <p
                    className={`mt-1 text-[10px] font-bold ${
                      cost === null ? 'text-slate-400' : affordable ? 'text-emerald-600' : 'text-rose-500'
                    }`}
                  >
                    {cost === null ? '最大レベル' : affordable ? '強化できます' : '資金が不足しています'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => actions.upgradeFacility(id)}
                  disabled={!affordable}
                  title={cost !== null && !affordable ? '資金が不足しています' : undefined}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    affordable
                      ? 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-200 hover:brightness-105 active:scale-[0.98]'
                      : 'cursor-not-allowed bg-slate-200 text-slate-400'
                  }`}
                >
                  {cost === null ? 'MAX' : `強化 ${formatMan(cost)}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-2 rounded-2xl bg-sky-50 p-3 text-[11px] font-medium leading-relaxed text-sky-800">
        <Building2 size={14} className="mt-0.5 shrink-0" />
        <p>
          校舎を強化すると1学年の定員が20人増えます。図書室・ICT環境は進度、自習室・グラウンド・冷暖房はメンタル回復に効きます。
        </p>
      </div>
      <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-[11px] font-medium leading-relaxed text-amber-800">
        <Info size={14} className="mt-0.5 shrink-0" />
        <p>施設Lvが上がるほど維持費も増えます（1Lvあたり月{formatMan(FACILITY_MAINTENANCE_PER_LEVEL)}）。</p>
      </div>
    </div>
  );
}
