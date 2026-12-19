import { BookOpen, Gauge, HeartPulse, Info, Sparkles } from 'lucide-react';
import { getAdvancedLabel, getPolicyEffects, getPolicyStyleLabel } from '../../game/logic';
import type { GameState } from '../../game/types';
import type { GameActions } from '../../hooks/useGame';

function formatWeekly(value: number): string {
  const rounded = Number(value.toFixed(2));
  return `${rounded > 0 ? '+' : ''}${rounded}/週`;
}

function formatSignedPct(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

export function PolicyPanel({ state, actions }: { state: GameState; actions: GameActions }) {
  const { strictness, advanced } = state.policy;
  const effects = getPolicyEffects(state.policy);
  const styleLabel = getPolicyStyleLabel(strictness);
  const advancedLabel = getAdvancedLabel(advanced);

  const abilityPct = (effects.abilityMult - 1) * 100;
  const curriculumPct = (effects.curriculumMult - 1) * 100;
  const mental = effects.mentalPerWeek;

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium leading-relaxed text-slate-500">
        学校の色を決めます。変更はすぐに校内へ反映されます。
      </p>

      <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-100 text-indigo-600">
              <Gauge size={17} strokeWidth={2.4} />
            </span>
            <div>
              <p className="text-sm font-extrabold text-slate-800">校風：自由 ⇔ 管理</p>
              <p className="text-[11px] font-semibold text-slate-500">現在：{styleLabel}</p>
            </div>
          </div>
          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-indigo-600 shadow-sm">
            {strictness}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] font-extrabold">
          <span className="text-emerald-600">自由・探究</span>
          <span className="text-rose-500">管理・詰め込み</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={strictness}
          onChange={(event) => actions.setPolicy('strictness', Number(event.target.value))}
          className="range-pop mt-1.5"
          aria-label="自由・探究と管理・詰め込みのバランス"
        />
        <p className="mt-2 text-[11px] font-medium leading-relaxed text-slate-500">
          {strictness <= 35
            ? '自主性を重んじ、探究や行事を重視します。メンタルは回復しやすく、評判も伸びやすい方針です。'
            : strictness >= 65
              ? '規律と反復演習を重視します。学力と進度は伸びやすい一方、メンタルは下がりやすくなります。'
              : '自由と管理のバランスを取ります。左へ動かすと自由寄り、右へ動かすと管理寄りになります。'}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-600">
              <Sparkles size={17} strokeWidth={2.4} />
            </span>
            <div>
              <p className="text-sm font-extrabold text-slate-800">先取り学習の強度</p>
              <p className="text-[11px] font-semibold text-slate-500">現在：{advancedLabel}</p>
            </div>
          </div>
          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-violet-600 shadow-sm">
            {advanced}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] font-extrabold">
          <span className="text-slate-500">基礎重視</span>
          <span className="text-violet-600">先取り重視</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={advanced}
          onChange={(event) => actions.setPolicy('advanced', Number(event.target.value))}
          className="range-pop range-pop-advanced mt-1.5"
          aria-label="先取り学習の強度"
        />
        <p className="mt-2 text-[11px] font-medium leading-relaxed text-slate-500">
          {advanced <= 25
            ? '基礎をていねいに固めます。負担が少なく、メンタルを保ちやすい設定です。'
            : advanced >= 70
              ? '先の単元まで進めます。学力と進度が大きく伸びますが、メンタルへの負担も大きくなります。'
              : '基礎と先取りのバランスを取ります。無理なく学力を伸ばせる設定です。'}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-[11px] font-extrabold text-slate-400">この方針の効果（毎週）</p>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-slate-50 p-2.5 text-center ring-1 ring-slate-100">
            <p className="text-[10px] font-bold text-slate-400">学力上昇</p>
            <p className="mt-0.5 font-rounded text-sm font-extrabold tabular-nums text-indigo-600">
              {formatSignedPct(abilityPct)}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-2.5 text-center ring-1 ring-slate-100">
            <p className="text-[10px] font-bold text-slate-400">進度</p>
            <p className="mt-0.5 font-rounded text-sm font-extrabold tabular-nums text-violet-600">
              {formatSignedPct(curriculumPct)}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-2.5 text-center ring-1 ring-slate-100">
            <p className="text-[10px] font-bold text-slate-400">メンタル</p>
            <p
              className={`mt-0.5 font-rounded text-sm font-extrabold tabular-nums ${
                mental >= 0 ? 'text-emerald-600' : 'text-rose-500'
              }`}
            >
              {formatWeekly(mental)}
            </p>
          </div>
        </div>
        <p className="mt-2 text-[11px] font-medium leading-relaxed text-slate-500">
          自由寄りにするほど、評判（+{effects.reputationPerWeek.toFixed(2)}/週）と知名度（+
          {effects.awarenessPerWeek.toFixed(2)}/週）が自然に伸びます。
        </p>
      </div>

      <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-[11px] font-medium leading-relaxed text-amber-800">
        <Info size={14} className="mt-0.5 shrink-0" />
        <p>変更はすぐに毎週の学力上昇・メンタル変化・進度に反映されます。時間を止めずに調整できます。</p>
      </div>

      <div className="space-y-1.5 text-[10px] font-bold text-slate-400">
        <p className="flex items-center gap-1.5">
          <BookOpen size={12} className="shrink-0" /> 進度が100%に近いほど学力が伸びる
        </p>
        <p className="flex items-center gap-1.5">
          <HeartPulse size={12} className="shrink-0" /> メンタルが低いと学力が伸びにくい
        </p>
      </div>
    </div>
  );
}
