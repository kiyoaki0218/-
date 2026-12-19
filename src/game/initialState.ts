import {
  FACILITY_ORDER,
  GRADE_KEYS,
  INITIAL_AWARENESS,
  INITIAL_FUNDS,
  INITIAL_GRADES,
  INITIAL_POLICY,
  INITIAL_REPUTATION,
  INITIAL_TEACHERS,
  SCHOOL_NAME,
} from './constants';
import type { FacilityId, FacilityState, GameState, GradeKey, GradeState } from './types';

/**
 * 初期状態（1年目4月 第1週）を生成する。
 * 将来 LocalStorage セーブを追加するときは、保存データが無い場合のフォールバックとして使えます。
 */
export function createInitialState(): GameState {
  const facilities = {} as Record<FacilityId, FacilityState>;
  for (const id of FACILITY_ORDER) {
    facilities[id] = { level: 1 };
  }

  const grades = {} as Record<GradeKey, GradeState>;
  for (const key of GRADE_KEYS) {
    grades[key] = { ...INITIAL_GRADES[key] };
  }

  const totalStudents = GRADE_KEYS.reduce((sum, key) => sum + grades[key].students, 0);
  const weightedAbility = GRADE_KEYS.reduce((sum, key) => sum + grades[key].ability * grades[key].students, 0);
  const averageAbility = totalStudents > 0 ? weightedAbility / totalStudents : 0;

  return {
    version: 1,
    schoolName: SCHOOL_NAME,
    year: 1,
    month: 4,
    week: 1,
    speed: 1,
    funds: INITIAL_FUNDS,
    reputation: INITIAL_REPUTATION,
    awareness: INITIAL_AWARENESS,
    deviation: null,
    mockCount: 0,
    bestDeviation: null,
    policy: { ...INITIAL_POLICY },
    facilities,
    teachers: { ...INITIAL_TEACHERS },
    grades,
    history: [
      {
        label: '1年4月',
        deviation: null,
        ability: Math.round(averageAbility * 10) / 10,
        funds: INITIAL_FUNDS,
        students: totalStudents,
      },
    ],
    ticker: [
      {
        id: 2,
        text: '右のメニューから、方針・設備・教員・広報にいつでも介入できます。',
        tone: 'info',
      },
      {
        id: 1,
        text: '青嵐学院が開校しました。最初の全国模試は1年7月の第4週です。',
        tone: 'good',
      },
    ],
    nextTickerId: 3,
    achievedMilestones: [],
    totalGraduates: 0,
  };
}
