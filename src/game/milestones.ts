import { FACILITY_ORDER } from './constants';
import type { FacilityState, FacilityId } from './types';

/** マイルストーン判定に必要な状態のスナップショット */
export interface MilestoneSnapshot {
  year: number;
  month: number;
  mockCount: number;
  bestDeviation: number | null;
  deviation: number | null;
  totalStudents: number;
  facilities: Record<FacilityId, FacilityState>;
  teacherQuality: number;
  awareness: number;
}

export interface MilestoneDef {
  id: string;
  title: string;
  description: string;
  /** 達成時に交付される補助金（円） */
  reward: number;
  check: (snapshot: MilestoneSnapshot) => boolean;
}

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'first-year',
    title: '最初の1年を終える',
    description: '1年目3月を終え、2年目4月を迎える。',
    reward: 1_500_000,
    check: (s) => s.year >= 2,
  },
  {
    id: 'first-mock',
    title: '初の模試を経験',
    description: '初回の全国模試を最後まで受ける。',
    reward: 500_000,
    check: (s) => s.mockCount >= 1,
  },
  {
    id: 'deviation-50',
    title: '初の模試で偏差値50を記録',
    description: '全国模試で学校平均偏差値50以上を記録する。',
    reward: 2_000_000,
    check: (s) => (s.bestDeviation ?? 0) >= 50,
  },
  {
    id: 'library-lv2',
    title: '図書室 Lv2 達成',
    description: '図書室をLv2に強化する。',
    reward: 800_000,
    check: (s) => s.facilities.library.level >= 2,
  },
  {
    id: 'students-200',
    title: '在校生200人突破',
    description: '在校生が200人を超える。',
    reward: 1_500_000,
    check: (s) => s.totalStudents >= 200,
  },
  {
    id: 'faculty-quality-3',
    title: '教員の質 Lv3',
    description: '教員の質をLv3まで高める。',
    reward: 1_500_000,
    check: (s) => s.teacherQuality >= 3,
  },
  {
    id: 'awareness-50',
    title: '知名度50を突破',
    description: '学校の知名度を50以上にする。',
    reward: 2_000_000,
    check: (s) => s.awareness >= 50,
  },
  {
    id: 'deviation-55',
    title: '偏差値55を記録',
    description: '全国模試で学校平均偏差値55以上を記録する。',
    reward: 3_000_000,
    check: (s) => (s.bestDeviation ?? 0) >= 55,
  },
  {
    id: 'all-facilities-lv2',
    title: '充実した学びの環境',
    description: 'すべての施設をLv2以上にする。',
    reward: 3_000_000,
    check: (s) => FACILITY_ORDER.every((id) => s.facilities[id].level >= 2),
  },
  {
    id: 'deviation-60',
    title: '偏差値60の進学校へ',
    description: '全国模試で学校平均偏差値60以上を記録する。',
    reward: 5_000_000,
    check: (s) => (s.bestDeviation ?? 0) >= 60,
  },
];
