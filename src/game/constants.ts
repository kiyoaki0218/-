import type {
  FacilityId,
  FacilitySpec,
  GradeKey,
  GradeState,
  PolicyState,
  PrSpec,
  Speed,
  TeacherState,
} from './types';

export const SCHOOL_NAME = '青嵐学院';

export const WEEKS_PER_MONTH = 4;
/** 学校暦（4月始まり〜3月終わり） */
export const MONTH_SEQUENCE: readonly number[] = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
/** 全国模試を実施する月（7月・1月の第4週） */
export const MOCK_MONTHS: readonly number[] = [7, 1];

export const SPEED_OPTIONS: ReadonlyArray<{ value: Speed; label: string }> = [
  { value: 0, label: '一時停止' },
  { value: 1, label: '1x' },
  { value: 2, label: '2x' },
  { value: 4, label: '4x' },
];

/* ------------------------------------------------------------------ */
/* 初期値                                                              */
/* ------------------------------------------------------------------ */

export const INITIAL_FUNDS = 50_000_000;
export const INITIAL_REPUTATION = 8;
export const INITIAL_AWARENESS = 12;
export const INITIAL_POLICY: PolicyState = { strictness: 50, advanced: 30 };
// 生徒80人・教員9人（1人あたり約8.9人）で、初月から少し黒字になる収支バランス
export const INITIAL_TEACHERS: TeacherState = { count: 9, quality: 1 };

export const GRADE_KEYS: GradeKey[] = ['j1', 'j2', 'j3', 'h1', 'h2', 'h3'];

export const GRADE_META: Record<GradeKey, { label: string; stage: 'junior' | 'senior' }> = {
  j1: { label: '中1', stage: 'junior' },
  j2: { label: '中2', stage: 'junior' },
  j3: { label: '中3', stage: 'junior' },
  h1: { label: '高1', stage: 'senior' },
  h2: { label: '高2', stage: 'senior' },
  h3: { label: '高3', stage: 'senior' },
};

export const EMPTY_GRADE: GradeState = { students: 0, ability: 44, mental: 70, curriculum: 0 };

/** 1年目4月：設立直後。中1を中心に、高1も少し在籍している */
export const INITIAL_GRADES: Record<GradeKey, GradeState> = {
  j1: { students: 60, ability: 44, mental: 70, curriculum: 0 },
  j2: { ...EMPTY_GRADE },
  j3: { ...EMPTY_GRADE },
  h1: { students: 20, ability: 46.5, mental: 66, curriculum: 0 },
  h2: { ...EMPTY_GRADE },
  h3: { ...EMPTY_GRADE },
};

/* ------------------------------------------------------------------ */
/* 学習・進度の基本係数                                                */
/* ------------------------------------------------------------------ */

export const BASE_ABILITY_GAIN_PER_WEEK = 0.14;
export const BASE_CURRICULUM_GAIN_PER_WEEK = 1.55;
/** カリキュラム進捗100%のときに学力上昇へかかるボーナス */
export const CURRICULUM_ABILITY_BONUS = 0.15;
/** 教員1人あたりの目安生徒数（この比率で教員係数が 1.0 になる） */
export const IDEAL_STUDENTS_PER_TEACHER = 9;
export const AWARENESS_MONTHLY_DECAY = 0.3;

/* ------------------------------------------------------------------ */
/* 財務                                                                */
/* ------------------------------------------------------------------ */

export const TUITION_PER_STUDENT_MONTHLY = 70_000;
export const SUBSIDY_PER_STUDENT_MONTHLY = 10_000;
export const BASE_OPERATING_COST_MONTHLY = 1_800_000;
export const FACILITY_MAINTENANCE_PER_LEVEL = 100_000;
export const TEACHER_BASE_SALARY_MONTHLY = 430_000;
export const TEACHER_SALARY_PER_QUALITY = 60_000;
/** 速報ティッカーに収支を出す月（四半期ごと：6月・9月・12月・3月） */
export const FINANCE_REPORT_MONTHS: readonly number[] = [6, 9, 12, 3];

/* ------------------------------------------------------------------ */
/* 教員                                                                */
/* ------------------------------------------------------------------ */

export const MAX_TEACHERS = 48;
export const MAX_TEACHER_QUALITY = 5;
export const TEACHER_HIRE_COST = 800_000;
/** 質Lv1→2, 2→3, 3→4, 4→5 の強化費用 */
export const TEACHER_QUALITY_UPGRADE_COSTS: readonly number[] = [2_500_000, 4_500_000, 7_000_000, 10_000_000];
export const TEACHER_QUALITY_ABILITY_PER_LEVEL = 0.1;

/* ------------------------------------------------------------------ */
/* 入学・定員                                                          */
/* ------------------------------------------------------------------ */

export const BASE_GRADE_CAPACITY = 70;
export const BASE_J1_INTAKE = 70;
export const BASE_H1_INTAKE = 30;

/* ------------------------------------------------------------------ */
/* 施設                                                                */
/* ------------------------------------------------------------------ */

export const MAX_FACILITY_LEVEL = 5;

export const FACILITY_ORDER: FacilityId[] = ['building', 'library', 'study', 'ict', 'gym', 'aircon'];

export const FACILITY_SPECS: Record<FacilityId, FacilitySpec> = {
  building: {
    id: 'building',
    name: '校舎',
    tagline: '学びの拠点。定員と学習環境を広げます。',
    baseCost: 4_000_000,
    perLevel: { ability: 0.025, capacity: 20, prestige: 0.15 },
  },
  library: {
    id: 'library',
    name: '図書室',
    tagline: '読書と調べ学習で、学力と進度を支えます。',
    baseCost: 2_500_000,
    perLevel: { ability: 0.02, curriculum: 0.03, prestige: 0.12 },
  },
  study: {
    id: 'study',
    name: '自習室',
    tagline: '集中できる空間が、学習と心の回復を助けます。',
    baseCost: 2_000_000,
    perLevel: { ability: 0.015, mental: 0.12, prestige: 0.08 },
  },
  ict: {
    id: 'ict',
    name: 'ICT環境',
    tagline: 'デジタル教材で、授業の進度と理解が進みます。',
    baseCost: 2_500_000,
    perLevel: { ability: 0.02, curriculum: 0.04, prestige: 0.12 },
  },
  gym: {
    id: 'gym',
    name: 'グラウンド',
    tagline: '体を動かして、メンタルをリフレッシュします。',
    baseCost: 2_200_000,
    perLevel: { mental: 0.16, prestige: 0.12 },
  },
  aircon: {
    id: 'aircon',
    name: '冷暖房',
    tagline: '快適な教室環境で、集中力とメンタルを保ちます。',
    baseCost: 1_800_000,
    perLevel: { ability: 0.005, mental: 0.1, prestige: 0.06 },
  },
};

/* ------------------------------------------------------------------ */
/* 広報アクション                                                      */
/* ------------------------------------------------------------------ */

export const PR_ACTIONS: PrSpec[] = [
  {
    id: 'briefing',
    name: '学校説明会',
    description: '地域の家庭に学校の魅力を直接伝えます。',
    cost: 800_000,
    awareness: 5,
    reputation: 1.2,
  },
  {
    id: 'sns',
    name: 'SNS広報',
    description: '授業や行事の様子を発信して認知を広げます。',
    cost: 350_000,
    awareness: 2.2,
    reputation: 0.2,
  },
  {
    id: 'local',
    name: '地域イベント',
    description: '地域の催しに参加して、つながりと信頼を深めます。',
    cost: 500_000,
    awareness: 1.5,
    reputation: 1.0,
  },
];
