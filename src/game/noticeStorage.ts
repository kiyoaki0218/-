import type { TickerItem, TickerTone } from './types';

/**
 * 速報ティッカーの内容を localStorage に保存し、別タブで開いたお知らせページと共有する。
 * 【将来の拡張ポイント：LocalStorage セーブ】ゲーム状態全体の保存にも同じ仕組みを使えます。
 */
export const NOTICES_STORAGE_KEY = 'chuko-ikkan:notices:v1';

export interface StoredNotices {
  schoolName: string;
  updatedAt: number;
  /** 新しいお知らせが先頭 */
  items: TickerItem[];
}

const VALID_TONES: TickerTone[] = ['info', 'good', 'growth', 'warn', 'exam', 'milestone', 'money'];

function isTickerItem(value: unknown): value is TickerItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Partial<TickerItem>;
  return (
    typeof item.id === 'number' &&
    typeof item.text === 'string' &&
    typeof item.tone === 'string' &&
    (VALID_TONES as string[]).includes(item.tone)
  );
}

export function saveNotices(items: TickerItem[], schoolName: string): void {
  try {
    const payload: StoredNotices = { schoolName, updatedAt: Date.now(), items };
    window.localStorage.setItem(NOTICES_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // localStorage が使えない環境では別タブ同期をあきらめ、ゲームは通常どおり動かす
  }
}

export function loadNotices(): StoredNotices | null {
  try {
    const raw = window.localStorage.getItem(NOTICES_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const data = parsed as Partial<StoredNotices>;
    return {
      schoolName: typeof data.schoolName === 'string' ? data.schoolName : '',
      updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : 0,
      items: Array.isArray(data.items) ? data.items.filter(isTickerItem) : [],
    };
  } catch {
    return null;
  }
}
