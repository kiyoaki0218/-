/** 表示用の数値・金額フォーマット */

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** 例: 50000000 -> "¥50,000,000" */
export function formatYen(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}¥${Math.abs(rounded).toLocaleString('ja-JP')}`;
}

/** 例: 500000 -> "50万円", 1250000 -> "125万円" */
export function formatMan(value: number, options?: { sign?: boolean }): string {
  const rounded = Math.round(value / 10_000);
  const abs = Math.abs(rounded).toLocaleString('ja-JP');
  if (rounded < 0) return `-${abs}万円`;
  if (rounded > 0 && options?.sign) return `+${abs}万円`;
  return `${abs}万円`;
}

/** 例: 8 -> "8.0" */
export function formatDecimal(value: number, digits = 1): string {
  return value.toFixed(digits);
}

/** 例: 0.5 -> "+0.5", -0.2 -> "-0.2" */
export function formatSignedDecimal(value: number, digits = 1): string {
  const fixed = value.toFixed(digits);
  if (Number(fixed) > 0) return `+${fixed}`;
  return fixed;
}

/** 例: 12.34 -> "12.3%"（割合を渡す） */
export function formatRate(rate: number, digits = 1): string {
  return `${(rate * 100).toFixed(digits)}%`;
}
