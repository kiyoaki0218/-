import { useEffect, useState } from 'react';
import { CalendarClock, Crown, GraduationCap, SlidersHorizontal, Sparkles, UserRound } from 'lucide-react';
import { FACILITY_ORDER, FACILITY_SPECS, MAX_FACILITY_LEVEL } from '../game/constants';
import { getAdvancedLabel, getNextMockInfo, getPolicyStyleLabel } from '../game/logic';
import { CAMPUS_PEOPLE } from '../game/people';
import type { FacilitySpec, GameState } from '../game/types';
import { FACILITY_THEME, LevelPips, formatFacilityPerLevel } from './facilityVisuals';

function LevelBadge({ level }: { level: number }) {
  return (
    <span className="rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-extrabold text-slate-700 shadow-sm">
      Lv.{level}
    </span>
  );
}

function LevelBadges({ level }: { level: number }) {
  return (
    <>
      {level >= 3 && (
        <span
          className="grid h-6 w-6 place-items-center rounded-full bg-white/85 text-amber-500 shadow-sm"
          title="充実した施設"
        >
          <Sparkles size={13} strokeWidth={2.6} />
        </span>
      )}
      {level >= 4 && (
        <span
          className="grid h-6 w-6 place-items-center rounded-full bg-white/85 text-orange-500 shadow-sm"
          title="名門校の風格"
        >
          <Crown size={13} strokeWidth={2.6} />
        </span>
      )}
    </>
  );
}

/** 校舎のイラスト。Lv が上がると翼棟・時計・旗・金の屋根・星が増える */
function SchoolBuildingSvg({ level }: { level: number }) {
  const roofFill = level >= 5 ? '#fbbf24' : '#fb923c';
  const roofStroke = level >= 5 ? '#d97706' : '#ea580c';
  const windows = [
    { x: 76, y: 74 },
    { x: 136, y: 74 },
    { x: 76, y: 98 },
    { x: 136, y: 98 },
  ];

  return (
    <svg
      viewBox="0 0 240 160"
      className="h-auto w-full max-w-[310px] drop-shadow-[0_10px_10px_rgba(14,116,144,0.12)]"
      role="img"
      aria-label={`校舎 Lv.${level} のイラスト`}
    >
      <circle cx="208" cy="24" r="14" fill="#fde68a" opacity="0.9" />
      <g fill="#ffffff" opacity="0.85">
        <ellipse cx="36" cy="28" rx="20" ry="8" />
        <ellipse cx="50" cy="22" rx="14" ry="7" />
        <ellipse cx="164" cy="18" rx="13" ry="5" />
      </g>
      <ellipse cx="120" cy="148" rx="112" ry="10" fill="#86efac" opacity="0.55" />

      {level >= 4 && (
        <g>
          <rect x="24" y="84" width="42" height="60" rx="7" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
          <polygon points="20,86 45,68 70,86" fill="#fdba74" stroke="#ea580c" strokeWidth="2.5" strokeLinejoin="round" />
          {[34, 52].map((x) => (
            <g key={x}>
              <rect x={x} y="94" width="10" height="10" rx="2" fill="#bae6fd" />
              <rect x={x} y="114" width="10" height="10" rx="2" fill="#bae6fd" />
            </g>
          ))}
        </g>
      )}

      {level >= 2 && (
        <g>
          <rect x="174" y="86" width="42" height="58" rx="7" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
          <polygon points="170,88 195,70 220,88" fill="#fdba74" stroke="#ea580c" strokeWidth="2.5" strokeLinejoin="round" />
          {[180, 198].map((x) => (
            <g key={x}>
              <rect x={x} y="96" width="10" height="10" rx="2" fill="#bae6fd" />
              <rect x={x} y="116" width="10" height="10" rx="2" fill="#bae6fd" />
            </g>
          ))}
        </g>
      )}

      {level < 4 && (
        <g>
          <rect x="38" y="118" width="5" height="24" rx="2" fill="#92400e" />
          <circle cx="40" cy="112" r="15" fill="#4ade80" />
          <circle cx="32" cy="118" r="10" fill="#86efac" opacity="0.9" />
        </g>
      )}
      {level < 2 && (
        <g>
          <rect x="194" y="120" width="5" height="22" rx="2" fill="#92400e" />
          <circle cx="196" cy="114" r="14" fill="#4ade80" />
          <circle cx="204" cy="120" r="9" fill="#86efac" opacity="0.9" />
        </g>
      )}

      <rect x="66" y="62" width="108" height="82" rx="8" fill="#fff7ed" stroke="#f59e0b" strokeWidth="3" />
      <polygon points="56,66 120,28 184,66" fill={roofFill} stroke={roofStroke} strokeWidth="3" strokeLinejoin="round" />

      {level >= 3 && (
        <g>
          <line x1="160" y1="53" x2="160" y2="32" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M160 32 L178 37 L160 42 Z" fill="#38bdf8" />
          <circle cx="120" cy="52" r="8.5" fill="#ffffff" stroke={roofStroke} strokeWidth="2.5" />
          <line x1="120" y1="52" x2="120" y2="47" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="120" y1="52" x2="124" y2="54" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {windows.map((w) => (
        <g key={`${w.x}-${w.y}`}>
          <rect x={w.x} y={w.y} width="28" height="16" rx="3.5" fill="#bae6fd" stroke="#38bdf8" strokeWidth="2" />
          <line x1={w.x + 14} y1={w.y} x2={w.x + 14} y2={w.y + 16} stroke="#7dd3fc" strokeWidth="1.5" />
        </g>
      ))}

      <rect x="105" y="111" width="30" height="33" rx="4" fill="#fb923c" stroke="#ea580c" strokeWidth="2.5" />
      <circle cx="128" cy="128" r="2" fill="#fff7ed" />
      {level >= 4 && <rect x="99" y="107" width="42" height="5" rx="2.5" fill="#fb7185" />}

      {level >= 5 && (
        <g>
          <path
            d="M120 24 L123.5 32 L132 33 L125.8 38.8 L127.5 47 L120 42.8 L112.5 47 L114.2 38.8 L108 33 L116.5 32 Z"
            fill="#fef08a"
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="92" cy="46" r="2.2" fill="#fde047" />
          <circle cx="148" cy="46" r="2.2" fill="#fde047" />
        </g>
      )}
    </svg>
  );
}

function FacilityCard({ spec, level }: { spec: FacilitySpec; level: number }) {
  const theme = FACILITY_THEME[spec.id];
  const Icon = theme.icon;
  const nextEffect = formatFacilityPerLevel(spec.perLevel);
  const elevation = level >= 4 ? 'shadow-lg' : level >= 2 ? 'shadow-md' : 'shadow-sm';

  if (spec.id === 'building') {
    return (
      <div
        className={`relative col-span-2 row-span-2 flex min-h-[330px] flex-col overflow-hidden rounded-[28px] border-2 p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl sm:p-5 ${theme.card} ${elevation}`}
      >
        <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/50 blur-xl" />
        <div className="relative z-10 flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className={`grid h-11 w-11 place-items-center rounded-2xl shadow-lg ${theme.iconBox}`}>
              <Icon size={22} strokeWidth={2.3} />
            </span>
            <div>
              <h3 className="font-rounded text-xl font-extrabold text-slate-800 sm:text-2xl">{spec.name}</h3>
              <p className="text-[11px] font-bold text-slate-500">学びの拠点</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <LevelBadges level={level} />
            <LevelBadge level={level} />
          </div>
        </div>

        <div className="relative flex flex-1 items-center justify-center py-2">
          <SchoolBuildingSvg level={level} />
        </div>

        <div className="relative z-10 rounded-2xl bg-white/70 p-3 ring-1 ring-white/70 backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold leading-snug text-slate-600 sm:text-xs">{spec.tagline}</p>
            <LevelPips level={level} activeClass={theme.accent} />
          </div>
          <p className={`mt-1.5 text-[11px] font-extrabold leading-snug ${theme.text}`}>
            {level >= MAX_FACILITY_LEVEL ? '最大レベルに到達しました' : `次のLvで ${nextEffect}`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex min-h-[152px] flex-col overflow-hidden rounded-[24px] border-2 p-3.5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
        spec.id === 'aircon' ? 'col-span-2 lg:col-span-1' : ''
      } ${theme.card} ${elevation}`}
    >
      <div className="pointer-events-none absolute -right-6 -top-8 h-20 w-20 rounded-full bg-white/45 blur-lg" />
      <div className="relative z-10 flex items-start justify-between gap-2">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl shadow-md ${theme.iconBox}`}>
          <Icon size={18} strokeWidth={2.3} />
        </span>
        <div className="flex shrink-0 items-center gap-1">
          <LevelBadges level={level} />
          <LevelBadge level={level} />
        </div>
      </div>

      <h3 className="relative z-10 mt-2.5 font-rounded text-base font-extrabold text-slate-800">{spec.name}</h3>
      <p className="relative z-10 mt-0.5 line-clamp-2 text-[11px] font-medium leading-relaxed text-slate-500">
        {spec.tagline}
      </p>
      <p className={`relative z-10 mt-1.5 text-[10px] font-extrabold leading-snug ${theme.text}`}>
        {level >= MAX_FACILITY_LEVEL ? '最大レベルに到達' : `次Lv: ${nextEffect}`}
      </p>

      <div className="relative z-10 mt-auto flex items-center justify-between gap-2 pt-2.5">
        <LevelPips level={level} activeClass={theme.accent} />
        <span className="shrink-0 whitespace-nowrap text-[10px] font-bold text-slate-400">
          {level} / {MAX_FACILITY_LEVEL}
        </span>
      </div>
    </div>
  );
}

/** 生徒・先生のシンボル。一定時間ごとにランダムな吹き出しコメントを出す */
function CampusPeople() {
  const [bubble, setBubble] = useState({ person: 0, message: 0 });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBubble((prev) => {
        const person =
          (prev.person + 1 + Math.floor(Math.random() * (CAMPUS_PEOPLE.length - 1))) % CAMPUS_PEOPLE.length;
        const message = Math.floor(Math.random() * CAMPUS_PEOPLE[person].messages.length);
        return { person, message };
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const activePerson = CAMPUS_PEOPLE[bubble.person];
  const activeMessage = activePerson.messages[bubble.message % activePerson.messages.length];

  return (
    <div className="relative z-10 mt-4 flex flex-col items-center rounded-3xl bg-white/60 px-3 pb-4 pt-3 ring-1 ring-white/70 backdrop-blur-sm">
      <div className="flex min-h-[68px] w-full items-center justify-center">
        <div
          key={`${bubble.person}-${bubble.message}`}
          className="relative max-w-[94%] animate-bubble-in rounded-2xl bg-white px-4 py-2.5 text-center shadow-card ring-1 ring-slate-100 sm:max-w-2xl"
        >
          <p className="font-rounded text-xs font-bold leading-relaxed text-slate-700 sm:text-sm">
            <span
              className={`mr-1.5 text-[11px] font-extrabold ${
                activePerson.kind === 'student' ? 'text-sky-600' : 'text-violet-600'
              }`}
            >
              {activePerson.name}
            </span>
            「{activeMessage}」
          </p>
          <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 rounded-sm bg-white" />
        </div>
      </div>

      <div className="mt-3 flex w-full items-start justify-center gap-2 sm:gap-5">
        {CAMPUS_PEOPLE.map((person, index) => {
          const isActive = index === bubble.person;
          const Icon = person.kind === 'student' ? UserRound : GraduationCap;
          return (
            <div key={person.id} className="flex w-12 flex-col items-center gap-1 sm:w-14">
              <div
                className={`grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br text-white transition-all duration-300 sm:h-11 sm:w-11 ${person.avatar} ${
                  isActive
                    ? '-translate-y-1 scale-110 shadow-lg ring-4 ring-white'
                    : 'opacity-85 shadow-sm ring-2 ring-white/70'
                }`}
                role="img"
                aria-label={`${person.role} ${person.name}`}
              >
                <Icon size={19} strokeWidth={2.3} />
              </div>
              <span
                className={`max-w-full truncate text-[10px] font-extrabold leading-tight ${
                  isActive ? 'text-slate-800' : 'text-slate-400'
                }`}
              >
                {person.name}
              </span>
              <span className="-mt-0.5 text-[9px] font-semibold leading-tight text-slate-400">{person.role}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CampusView({ state }: { state: GameState }) {
  const nextMock = getNextMockInfo(state);
  const styleLabel = getPolicyStyleLabel(state.policy.strictness);
  const advancedLabel = getAdvancedLabel(state.policy.advanced);

  return (
    <section className="rounded-3xl bg-white/90 p-4 shadow-soft ring-1 ring-white/70 backdrop-blur sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-indigo-500">Campus View</p>
          <h2 className="mt-0.5 font-rounded text-xl font-extrabold text-slate-900 sm:text-2xl">キャンパスビュー</h2>
          <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
            施設を強化すると、キャンパスの見た目と学びの環境が豊かになります。
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-[11px] font-extrabold text-indigo-600">
            <SlidersHorizontal size={13} />
            {styleLabel}・{advancedLabel}
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-[11px] font-extrabold text-rose-600"
            title={`次回の全国模試：${nextMock.label}`}
          >
            <CalendarClock size={13} />
            次の模試まで あと{nextMock.weeks}週
          </span>
        </div>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-[28px] bg-gradient-to-b from-sky-100 via-cyan-50/70 to-emerald-50 p-3 ring-1 ring-sky-100 sm:p-4">
        <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-amber-200/50 blur-2xl" />
        <div className="pointer-events-none absolute -left-14 top-24 h-48 w-48 rounded-full bg-white/60 blur-2xl" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-emerald-200/50 to-transparent" />

        <div className="relative z-10 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {FACILITY_ORDER.map((id) => (
            <FacilityCard key={id} spec={FACILITY_SPECS[id]} level={state.facilities[id].level} />
          ))}
        </div>

        <CampusPeople />
      </div>
    </section>
  );
}
