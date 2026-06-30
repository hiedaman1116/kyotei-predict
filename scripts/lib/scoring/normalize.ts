export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// 0-100のパーセント値を0-1に正規化。nullの場合はneutral(0.5)を返す
export function percentToUnit(value: number | null): number {
  if (value == null || Number.isNaN(value)) return 0.5;
  return clamp(value / 100, 0, 1);
}

// 6艇中の順位(1が最良)を0-1スコアに変換。1位=1.0, 6位=1/6
export function rankToScore(rank: number, total: number): number {
  return (total - rank + 1) / total;
}

// 平均ST: 小さいほど良い。best=0.10秒, worst=0.30秒を0-1に正規化
export function startTimingToScore(st: number | null, best: number, worst: number): number {
  if (st == null || Number.isNaN(st)) return 0.5;
  return clamp((worst - st) / (worst - best), 0, 1);
}
