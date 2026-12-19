import { useEffect, useMemo, useReducer } from 'react';
import { createInitialState } from '../game/initialState';
import { gameReducer } from '../game/logic';
import type { FacilityId, PolicyKey, PrActionId, Speed } from '../game/types';

/** 1x のときに1週間進むのにかかる時間（ミリ秒） */
const WEEK_MS_AT_1X = 1000;

/**
 * ゲーム状態とリアルタイム進行を管理するフック。
 *
 * 【将来の拡張ポイント：LocalStorage セーブ】
 * - 保存: このフック内の useEffect で state を JSON 化して localStorage.setItem(KEY, ...) する。
 * - 復元: useReducer の初期化関数で localStorage を読み、無ければ createInitialState() を返す。
 * - 個別生徒リストを追加した場合も、GameState を丸ごと保存すれば復元できます。
 *   ただし「一時停止（speed: 0）」で保存する、バージョン番号を確認するなどの対策を入れてください。
 */
export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);

  useEffect(() => {
    if (state.speed === 0) return undefined;
    const timer = window.setInterval(() => {
      dispatch({ type: 'TICK' });
    }, WEEK_MS_AT_1X / state.speed);
    return () => window.clearInterval(timer);
  }, [state.speed]);

  const actions = useMemo(
    () => ({
      setSpeed: (speed: Speed) => dispatch({ type: 'SET_SPEED', speed }),
      setPolicy: (key: PolicyKey, value: number) => dispatch({ type: 'SET_POLICY', key, value }),
      upgradeFacility: (id: FacilityId) => dispatch({ type: 'UPGRADE_FACILITY', id }),
      hireTeacher: () => dispatch({ type: 'HIRE_TEACHER' }),
      upgradeTeacherQuality: () => dispatch({ type: 'UPGRADE_TEACHER_QUALITY' }),
      runPR: (id: PrActionId) => dispatch({ type: 'RUN_PR', id }),
    }),
    [],
  );

  return { state, actions };
}

export type GameActions = ReturnType<typeof useGame>['actions'];
