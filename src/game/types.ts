/**
 * ゲーム全体で使う型定義。
 * UI とロジックを分離するため、状態はすべてこのファイルの型で表現します。
 */

export type GradeKey = 'j1' | 'j2' | 'j3' | 'h1' | 'h2' | 'h3';

export type FacilityId = 'building' | 'library' | 'study' | 'ict' | 'gym' | 'aircon';

/** 0 = 一時停止, 1 = 1x, 2 = 2x, 4 = 4x */
export type Speed = 0 | 1 | 2 | 4;

export type TickerTone = 'info' | 'good' | 'growth' | 'warn' | 'exam' | 'milestone' | 'money';

export type PolicyKey = 'strictness' | 'advanced';

export type PrActionId = 'briefing' | 'sns' | 'local';

/**
 * 学年ごとの集約データ。
 *
 * 【将来の拡張ポイント：個別生徒リスト】
 * 現在は「学年平均」だけを持ちます。個別生徒を追加するときは、この GradeState に
 * `students: Student[]`（氏名・学力・メンタル・特性など）を追加し、
 * 平均値は `students` から算出する形に置き換えてください。
 * その場合も UI 側は getSchoolStats() などの集計関数だけを見るようにしておくと、
 * ダッシュボードやグラフを大きく変えずに拡張できます。
 */
export interface GradeState {
  students: number;
  /** 平均学力（0〜100） */
  ability: number;
  /** 平均メンタル（0〜100） */
  mental: number;
  /** 今年度のカリキュラム進捗（0〜100） */
  curriculum: number;
}

export interface FacilityState {
  level: number;
}

export interface PolicyState {
  /** 0 = 自由・探究, 100 = 管理・詰め込み */
  strictness: number;
  /** 0 = 基礎重視, 100 = 先取り重視 */
  advanced: number;
}

export interface TeacherState {
  count: number;
  /** 教員の質（1〜5） */
  quality: number;
}

export interface TickerItem {
  id: number;
  text: string;
  tone: TickerTone;
}

export interface HistoryPoint {
  /** 例: "1年4月" */
  label: string;
  /** 模試前は null（観測不明） */
  deviation: number | null;
  ability: number;
  funds: number;
  students: number;
}

export interface GameState {
  version: 1;
  schoolName: string;
  /** 学校年度（1年目, 2年目, ...） */
  year: number;
  /** 学校暦の月（4〜12, 1〜3） */
  month: number;
  /** 月内の週（1〜4） */
  week: number;
  speed: Speed;
  funds: number;
  /** 評判（0〜100） */
  reputation: number;
  /** 知名度（0〜100） */
  awareness: number;
  /** 学校偏差値。初回模試までは null（＝「―」表示） */
  deviation: number | null;
  mockCount: number;
  bestDeviation: number | null;
  policy: PolicyState;
  facilities: Record<FacilityId, FacilityState>;
  teachers: TeacherState;
  grades: Record<GradeKey, GradeState>;
  history: HistoryPoint[];
  ticker: TickerItem[];
  nextTickerId: number;
  achievedMilestones: string[];
  totalGraduates: number;
}

export interface FacilityPerLevel {
  /** 学習効率への加算（+0.02 なら Lv1→Lv2 で +2%） */
  ability?: number;
  /** カリキュラム進度への加算 */
  curriculum?: number;
  /** 週あたりのメンタル変化量 */
  mental?: number;
  /** 1学年あたりの定員増 */
  capacity?: number;
  /** 模試偏差値への補正 */
  prestige?: number;
}

export interface FacilitySpec {
  id: FacilityId;
  name: string;
  tagline: string;
  /** Lv1→Lv2 の費用。Lv が上がるごとに baseCost × 現在Lv となる */
  baseCost: number;
  perLevel: FacilityPerLevel;
}

export interface PrSpec {
  id: PrActionId;
  name: string;
  description: string;
  cost: number;
  awareness: number;
  reputation: number;
}

export interface FinanceSummary {
  tuition: number;
  subsidy: number;
  revenue: number;
  baseCost: number;
  facilityCost: number;
  salaryCost: number;
  expenses: number;
  balance: number;
}

export interface SchoolStats {
  totalStudents: number;
  activeGradeCount: number;
  averageAbility: number;
  averageMental: number;
  averageCurriculum: number;
  studentsPerTeacher: number;
  capacityPerGrade: number;
}

export interface TeacherFactor {
  ratio: number;
  ratioFactor: number;
  qualityFactor: number;
  factor: number;
}

export interface PolicyEffects {
  abilityMult: number;
  curriculumMult: number;
  mentalPerWeek: number;
  reputationPerWeek: number;
  awarenessPerWeek: number;
}

export interface FacilityEffects {
  abilityMult: number;
  curriculumMult: number;
  mentalPerWeek: number;
  capacityPerGrade: number;
  prestigeBonus: number;
}

export type GameAction =
  | { type: 'TICK' }
  | { type: 'SET_SPEED'; speed: Speed }
  | { type: 'SET_POLICY'; key: PolicyKey; value: number }
  | { type: 'UPGRADE_FACILITY'; id: FacilityId }
  | { type: 'HIRE_TEACHER' }
  | { type: 'UPGRADE_TEACHER_QUALITY' }
  | { type: 'RUN_PR'; id: PrActionId };
