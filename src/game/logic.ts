import {
  AWARENESS_MONTHLY_DECAY,
  BASE_ABILITY_GAIN_PER_WEEK,
  BASE_CURRICULUM_GAIN_PER_WEEK,
  BASE_GRADE_CAPACITY,
  BASE_H1_INTAKE,
  BASE_J1_INTAKE,
  BASE_OPERATING_COST_MONTHLY,
  CURRICULUM_ABILITY_BONUS,
  EMPTY_GRADE,
  FACILITY_MAINTENANCE_PER_LEVEL,
  FACILITY_ORDER,
  FACILITY_SPECS,
  FINANCE_REPORT_MONTHS,
  GRADE_KEYS,
  IDEAL_STUDENTS_PER_TEACHER,
  MAX_FACILITY_LEVEL,
  MAX_TEACHER_QUALITY,
  MAX_TEACHERS,
  MOCK_MONTHS,
  MONTH_SEQUENCE,
  PR_ACTIONS,
  TEACHER_BASE_SALARY_MONTHLY,
  TEACHER_HIRE_COST,
  TEACHER_QUALITY_ABILITY_PER_LEVEL,
  TEACHER_QUALITY_UPGRADE_COSTS,
  TEACHER_SALARY_PER_QUALITY,
  TUITION_PER_STUDENT_MONTHLY,
  SUBSIDY_PER_STUDENT_MONTHLY,
  WEEKS_PER_MONTH,
} from './constants';
import { clamp, formatMan } from './format';
import { MILESTONES, type MilestoneSnapshot } from './milestones';
import type {
  FacilityEffects,
  FacilityId,
  FacilityState,
  FinanceSummary,
  GameAction,
  GameState,
  GradeKey,
  GradeState,
  HistoryPoint,
  PolicyEffects,
  PolicyState,
  SchoolStats,
  TeacherFactor,
  TickerTone,
} from './types';

/* ------------------------------------------------------------------ */
/* 日付・表示ラベル                                                    */
/* ------------------------------------------------------------------ */

export function formatDateLabel(year: number, month: number, week: number): string {
  return `${year}年目 ${month}月 第${week}週`;
}

export function periodLabel(year: number, month: number): string {
  return `${year}年${month}月`;
}

interface NextDate {
  year: number;
  month: number;
  week: number;
  newSchoolYear: boolean;
}

/** 1週間進めた日付を返す（イベント処理は行わない） */
function stepDate(year: number, month: number, week: number): NextDate {
  if (week < WEEKS_PER_MONTH) {
    return { year, month, week: week + 1, newSchoolYear: false };
  }
  if (month === 3) {
    return { year: year + 1, month: 4, week: 1, newSchoolYear: true };
  }
  const index = MONTH_SEQUENCE.indexOf(month);
  const nextMonth = MONTH_SEQUENCE[(index + 1) % MONTH_SEQUENCE.length];
  return { year, month: nextMonth, week: 1, newSchoolYear: false };
}

/** 次の全国模試までの週数と実施日ラベル */
export function getNextMockInfo(state: GameState): { weeks: number; label: string } {
  let year = state.year;
  let month = state.month;
  let week = state.week;
  for (let step = 1; step <= 60; step += 1) {
    const next = stepDate(year, month, week);
    year = next.year;
    month = next.month;
    week = next.week;
    if (week === WEEKS_PER_MONTH && MOCK_MONTHS.includes(month)) {
      return { weeks: step, label: `${year}年${month}月 第4週` };
    }
  }
  return { weeks: 0, label: '' };
}

/* ------------------------------------------------------------------ */
/* 集計                                                                */
/* ------------------------------------------------------------------ */

export function getTotalStudents(state: GameState): number {
  return GRADE_KEYS.reduce((sum, key) => sum + state.grades[key].students, 0);
}

function weightedAverage(state: GameState, selector: (grade: GradeState) => number): number {
  let total = 0;
  let weighted = 0;
  for (const key of GRADE_KEYS) {
    const grade = state.grades[key];
    if (grade.students <= 0) continue;
    total += grade.students;
    weighted += selector(grade) * grade.students;
  }
  return total > 0 ? weighted / total : 0;
}

export function getSchoolStats(state: GameState): SchoolStats {
  const totalStudents = getTotalStudents(state);
  const activeGradeCount = GRADE_KEYS.filter((key) => state.grades[key].students > 0).length;
  return {
    totalStudents,
    activeGradeCount,
    averageAbility: weightedAverage(state, (g) => g.ability),
    averageMental: weightedAverage(state, (g) => g.mental),
    averageCurriculum: weightedAverage(state, (g) => g.curriculum),
    studentsPerTeacher: totalStudents / Math.max(1, state.teachers.count),
    capacityPerGrade: getFacilityEffects(state).capacityPerGrade,
  };
}

/* ------------------------------------------------------------------ */
/* 財務                                                                */
/* ------------------------------------------------------------------ */

export function getMonthlyFinance(state: GameState): FinanceSummary {
  const totalStudents = getTotalStudents(state);
  const tuition = totalStudents * TUITION_PER_STUDENT_MONTHLY;
  const subsidy = totalStudents * SUBSIDY_PER_STUDENT_MONTHLY;
  const revenue = tuition + subsidy;

  const baseCost = BASE_OPERATING_COST_MONTHLY;
  const totalFacilityLevels = FACILITY_ORDER.reduce((sum, id) => sum + state.facilities[id].level, 0);
  const facilityCost = totalFacilityLevels * FACILITY_MAINTENANCE_PER_LEVEL;
  const salaryPerTeacher =
    TEACHER_BASE_SALARY_MONTHLY + (state.teachers.quality - 1) * TEACHER_SALARY_PER_QUALITY;
  const salaryCost = state.teachers.count * salaryPerTeacher;
  const expenses = baseCost + facilityCost + salaryCost;

  return {
    tuition,
    subsidy,
    revenue,
    baseCost,
    facilityCost,
    salaryCost,
    expenses,
    balance: revenue - expenses,
  };
}

/* ------------------------------------------------------------------ */
/* 効果・係数                                                          */
/* ------------------------------------------------------------------ */

export function getPolicyEffects(policy: PolicyState): PolicyEffects {
  const strict = clamp(policy.strictness, 0, 100) / 100;
  const free = 1 - strict;
  const advanced = clamp(policy.advanced, 0, 100) / 100;
  return {
    abilityMult: 1 + strict * 0.18 - free * 0.04 + advanced * 0.14,
    curriculumMult: 1 - free * 0.05 + strict * 0.15 + advanced * 0.35,
    mentalPerWeek: free * 0.5 - strict * 0.5 - advanced * 0.3,
    reputationPerWeek: free * 0.05,
    awarenessPerWeek: free * 0.03,
  };
}

export function getFacilityEffects(state: GameState): FacilityEffects {
  let abilityMult = 1;
  let curriculumMult = 1;
  let mentalPerWeek = 0;
  let capacityPerGrade = BASE_GRADE_CAPACITY;
  let prestigeBonus = 0;

  for (const id of FACILITY_ORDER) {
    const spec = FACILITY_SPECS[id];
    const steps = Math.max(0, state.facilities[id].level - 1);
    const per = spec.perLevel;
    abilityMult += (per.ability ?? 0) * steps;
    curriculumMult += (per.curriculum ?? 0) * steps;
    mentalPerWeek += (per.mental ?? 0) * steps;
    capacityPerGrade += (per.capacity ?? 0) * steps;
    prestigeBonus += (per.prestige ?? 0) * steps;
  }

  return { abilityMult, curriculumMult, mentalPerWeek, capacityPerGrade, prestigeBonus };
}

export function getTeacherFactor(state: GameState): TeacherFactor {
  const totalStudents = getTotalStudents(state);
  const ratio = totalStudents / Math.max(1, state.teachers.count);
  const ratioFactor = clamp(1 + (IDEAL_STUDENTS_PER_TEACHER - ratio) * 0.035, 0.45, 1.15);
  const qualityFactor = 1 + (state.teachers.quality - 1) * TEACHER_QUALITY_ABILITY_PER_LEVEL;
  return { ratio, ratioFactor, qualityFactor, factor: ratioFactor * qualityFactor };
}

export function getFacilityUpgradeCost(id: FacilityId, currentLevel: number): number | null {
  if (currentLevel >= MAX_FACILITY_LEVEL) return null;
  return FACILITY_SPECS[id].baseCost * currentLevel;
}

export function getTeacherQualityUpgradeCost(currentQuality: number): number | null {
  if (currentQuality >= MAX_TEACHER_QUALITY) return null;
  return TEACHER_QUALITY_UPGRADE_COSTS[currentQuality - 1] ?? null;
}

/* ------------------------------------------------------------------ */
/* 入学予測                                                            */
/* ------------------------------------------------------------------ */

export function getIntakeDemand(state: GameState): number {
  return clamp(0.55 + state.awareness * 0.009 + state.reputation * 0.0035, 0.4, 1.8);
}

/** 翌年4月の中学1年入学者の予測（広報パネル用） */
export function predictNextIntake(state: GameState): { juniors: number; capacity: number; demand: number } {
  const capacity = getFacilityEffects(state).capacityPerGrade;
  const demand = getIntakeDemand(state);
  const juniors = clamp(Math.round(BASE_J1_INTAKE * demand), 20, capacity);
  return { juniors, capacity, demand };
}

export function getPolicyStyleLabel(strictness: number): string {
  if (strictness <= 35) return '自由・探究寄り';
  if (strictness >= 65) return '管理・詰め込み寄り';
  return 'バランス型';
}

export function getAdvancedLabel(advanced: number): string {
  if (advanced <= 25) return '基礎重視';
  if (advanced >= 70) return '先取り重視';
  return '標準';
}

/* ------------------------------------------------------------------ */
/* 内部ヘルパー                                                        */
/* ------------------------------------------------------------------ */

function cloneState(state: GameState): GameState {
  const facilities = {} as Record<FacilityId, FacilityState>;
  for (const id of FACILITY_ORDER) {
    facilities[id] = { ...state.facilities[id] };
  }
  const grades = {} as Record<GradeKey, GradeState>;
  for (const key of GRADE_KEYS) {
    grades[key] = { ...state.grades[key] };
  }
  return {
    ...state,
    policy: { ...state.policy },
    teachers: { ...state.teachers },
    facilities,
    grades,
    history: state.history.map((point) => ({ ...point })),
    ticker: [...state.ticker],
    achievedMilestones: [...state.achievedMilestones],
  };
}

function pushTicker(state: GameState, text: string, tone: TickerTone): void {
  state.ticker = [{ id: state.nextTickerId, text, tone }, ...state.ticker].slice(0, 12);
  state.nextTickerId += 1;
}

function upsertHistory(state: GameState, label: string): void {
  const stats = getSchoolStats(state);
  const point: HistoryPoint = {
    label,
    deviation: state.deviation,
    ability: Math.round(stats.averageAbility * 10) / 10,
    funds: Math.round(state.funds),
    students: stats.totalStudents,
  };
  const last = state.history[state.history.length - 1];
  if (last && last.label === label) {
    state.history[state.history.length - 1] = point;
  } else {
    state.history.push(point);
  }
  if (state.history.length > 180) {
    state.history = state.history.slice(-180);
  }
}

/* ------------------------------------------------------------------ */
/* 毎週の進行                                                          */
/* ------------------------------------------------------------------ */

function progressGrades(state: GameState): void {
  const facility = getFacilityEffects(state);
  const policy = getPolicyEffects(state.policy);
  const teacher = getTeacherFactor(state);

  for (const key of GRADE_KEYS) {
    const grade = state.grades[key];
    if (grade.students <= 0) continue;

    grade.mental = clamp(grade.mental + facility.mentalPerWeek + policy.mentalPerWeek, 5, 100);
    const mentalFactor = clamp(0.7 + ((grade.mental - 50) / 50) * 0.3, 0.55, 1.1);
    const curriculumFactor = 1 + (grade.curriculum / 100) * CURRICULUM_ABILITY_BONUS;
    const gain =
      BASE_ABILITY_GAIN_PER_WEEK *
      teacher.factor *
      facility.abilityMult *
      policy.abilityMult *
      mentalFactor *
      curriculumFactor;
    grade.ability = clamp(grade.ability + gain, 0, 100);

    const curriculumRate = BASE_CURRICULUM_GAIN_PER_WEEK * facility.curriculumMult * policy.curriculumMult;
    grade.curriculum = clamp(grade.curriculum + curriculumRate, 0, 100);
  }

  state.awareness = clamp(state.awareness + policy.awarenessPerWeek, 0, 100);
  state.reputation = clamp(state.reputation + policy.reputationPerWeek, 0, 100);
}

function runMockExam(state: GameState): void {
  const stats = getSchoolStats(state);
  const facility = getFacilityEffects(state);
  const policyBonus = (state.policy.strictness - 50) * 0.02 + state.policy.advanced * 0.012;
  const raw =
    50 +
    (stats.averageAbility - 50) * 0.8 +
    policyBonus +
    facility.prestigeBonus +
    state.reputation * 0.01;
  const deviation = clamp(Math.round(raw), 30, 78);
  const previous = state.deviation;

  state.deviation = deviation;
  state.mockCount += 1;
  state.bestDeviation = state.bestDeviation === null ? deviation : Math.max(state.bestDeviation, deviation);

  const reputationGain =
    deviation >= 50 ? 0.8 + (deviation - 50) * 0.4 : 0.15 + Math.max(0, deviation - 40) * 0.02;
  const awarenessGain = Math.max(0, (deviation - 45) * 0.12) + 0.2;
  state.reputation = clamp(state.reputation + reputationGain, 0, 100);
  state.awareness = clamp(state.awareness + awarenessGain, 0, 100);

  const diffText =
    previous === null ? '初の観測' : `前回比 ${deviation - previous >= 0 ? '+' : ''}${deviation - previous}`;
  pushTicker(state, `第${state.mockCount}回 全国模試：学校平均偏差値 ${deviation} を発表（${diffText}）`, 'exam');
  upsertHistory(state, periodLabel(state.year, state.month));
}

function processNewSchoolYear(state: GameState): void {
  const old = state.grades;
  const graduated = old.h3.students;
  if (graduated > 0) {
    state.totalGraduates += graduated;
    pushTicker(state, `高校3年生 ${graduated}人が卒業しました。`, 'good');
  }

  const capacity = getFacilityEffects(state).capacityPerGrade;
  const demand = getIntakeDemand(state);
  const j1Count = clamp(Math.round(BASE_J1_INTAKE * demand), 20, capacity);
  const intakeAbility = clamp(
    41 +
      state.awareness * 0.045 +
      state.reputation * 0.06 +
      (state.deviation !== null ? (state.deviation - 45) * 0.2 : 0),
    36,
    64,
  );
  const intakeMental = clamp(68 + (50 - state.policy.strictness) * 0.12, 55, 82);

  const newJ1: GradeState = { students: j1Count, ability: intakeAbility, mental: intakeMental, curriculum: 0 };
  const promote = (grade: GradeState): GradeState =>
    grade.students > 0
      ? { students: grade.students, ability: grade.ability, mental: grade.mental, curriculum: 0 }
      : { ...EMPTY_GRADE };

  // 中学3年が在籍していれば高校1年は内部進学。いなければ高校1年の外部募集を行う。
  const internalH1 = old.j3.students > 0;
  let newH1: GradeState;
  if (internalH1) {
    newH1 = promote(old.j3);
  } else {
    const h1Count = clamp(Math.round(BASE_H1_INTAKE * demand), 8, capacity);
    newH1 = { students: h1Count, ability: intakeAbility, mental: intakeMental, curriculum: 0 };
  }

  state.grades = {
    j1: newJ1,
    j2: promote(old.j1),
    j3: promote(old.j2),
    h1: newH1,
    h2: promote(old.h1),
    h3: promote(old.h2),
  };

  const h1Text = internalH1
    ? `高校1年は内部進学 ${newH1.students}人`
    : `高校1年 ${newH1.students}人`;
  pushTicker(
    state,
    `新年度：中学1年 ${j1Count}人、${h1Text}がそろいました（1学年定員 ${capacity}人）`,
    'growth',
  );
}

function checkMilestones(state: GameState): void {
  const snapshot: MilestoneSnapshot = {
    year: state.year,
    month: state.month,
    mockCount: state.mockCount,
    bestDeviation: state.bestDeviation,
    deviation: state.deviation,
    totalStudents: getTotalStudents(state),
    facilities: state.facilities,
    teacherQuality: state.teachers.quality,
    awareness: state.awareness,
  };

  for (const milestone of MILESTONES) {
    if (state.achievedMilestones.includes(milestone.id)) continue;
    if (!milestone.check(snapshot)) continue;
    state.achievedMilestones.push(milestone.id);
    state.funds += milestone.reward;
    pushTicker(state, `マイルストーン達成：${milestone.title}（補助金 ${formatMan(milestone.reward)}）`, 'milestone');
  }
}

/**
 * 1週間ぶん時間を進める。
 * 週次更新 → 月末なら財務・履歴確定 → 月替わり（4月なら入学・進級）→ 模試 → 目標判定 の順。
 */
export function advanceWeek(state: GameState): GameState {
  const s = cloneState(state);

  progressGrades(s);

  if (s.week === WEEKS_PER_MONTH) {
    const finance = getMonthlyFinance(s);
    s.funds += finance.balance;
    s.awareness = clamp(s.awareness - AWARENESS_MONTHLY_DECAY, 0, 100);

    const closingMonth = s.month;
    const closingLabel = periodLabel(s.year, closingMonth);
    upsertHistory(s, closingLabel);
    // 速報ティッカーは四半期ごとに収支を通知する（毎月の収支はヘッダーとダッシュボードで確認できる）
    if (FINANCE_REPORT_MONTHS.includes(closingMonth)) {
      pushTicker(
        s,
        `${closingLabel}の収支：${formatMan(finance.balance, { sign: true })}（収入 ${formatMan(finance.revenue)} / 支出 ${formatMan(finance.expenses)}）`,
        finance.balance >= 0 ? 'money' : 'warn',
      );
    }
    if (s.funds < 0 && s.funds - finance.balance >= 0) {
      pushTicker(s, '資金がマイナスになりました。設備投資や教員採用は計画的に進めましょう。', 'warn');
    }

    const next = stepDate(s.year, s.month, s.week);
    s.year = next.year;
    s.month = next.month;
    s.week = next.week;
    if (next.newSchoolYear) {
      processNewSchoolYear(s);
    }
  } else {
    s.week += 1;
  }

  if (s.week === WEEKS_PER_MONTH && MOCK_MONTHS.includes(s.month)) {
    runMockExam(s);
  }

  checkMilestones(s);
  return s;
}

/* ------------------------------------------------------------------ */
/* Reducer                                                             */
/* ------------------------------------------------------------------ */

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'TICK':
      return advanceWeek(state);

    case 'SET_SPEED':
      return state.speed === action.speed ? state : { ...state, speed: action.speed };

    case 'SET_POLICY': {
      const value = clamp(Math.round(action.value / 5) * 5, 0, 100);
      if (state.policy[action.key] === value) return state;
      return { ...state, policy: { ...state.policy, [action.key]: value } };
    }

    case 'UPGRADE_FACILITY': {
      const currentLevel = state.facilities[action.id].level;
      const cost = getFacilityUpgradeCost(action.id, currentLevel);
      if (cost === null || state.funds < cost) return state;
      const s = cloneState(state);
      s.funds -= cost;
      s.facilities[action.id].level = currentLevel + 1;
      pushTicker(
        s,
        `設備：${FACILITY_SPECS[action.id].name}をLv.${currentLevel + 1}に強化しました（${formatMan(cost)}）`,
        'growth',
      );
      checkMilestones(s);
      return s;
    }

    case 'HIRE_TEACHER': {
      if (state.teachers.count >= MAX_TEACHERS || state.funds < TEACHER_HIRE_COST) return state;
      const s = cloneState(state);
      s.funds -= TEACHER_HIRE_COST;
      s.teachers.count += 1;
      pushTicker(
        s,
        `教員：新しい先生を1名迎えました（教員 ${s.teachers.count}人 / 採用費 ${formatMan(TEACHER_HIRE_COST)}）`,
        'growth',
      );
      return s;
    }

    case 'UPGRADE_TEACHER_QUALITY': {
      const cost = getTeacherQualityUpgradeCost(state.teachers.quality);
      if (cost === null || state.funds < cost) return state;
      const s = cloneState(state);
      s.funds -= cost;
      s.teachers.quality += 1;
      pushTicker(
        s,
        `教員：研修を実施し、教員の質がLv.${s.teachers.quality}に上がりました（${formatMan(cost)}）`,
        'growth',
      );
      checkMilestones(s);
      return s;
    }

    case 'RUN_PR': {
      const spec = PR_ACTIONS.find((actionSpec) => actionSpec.id === action.id);
      if (!spec || state.funds < spec.cost) return state;
      const s = cloneState(state);
      s.funds -= spec.cost;
      s.awareness = clamp(s.awareness + spec.awareness, 0, 100);
      s.reputation = clamp(s.reputation + spec.reputation, 0, 100);
      pushTicker(
        s,
        `広報：${spec.name}を実施しました（知名度 +${spec.awareness.toFixed(1)} / 評判 +${spec.reputation.toFixed(1)}）`,
        'info',
      );
      checkMilestones(s);
      return s;
    }

    default:
      return state;
  }
}
