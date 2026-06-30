import type { AccuracyDailyRow } from "../lib/queries";

export function AccuracyChart({ rows }: { rows: AccuracyDailyRow[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-gray-500">まだ集計データがありません。</p>;
  }

  const totalRaces = rows.reduce((sum, r) => sum + r.total_races, 0);
  const totalHits = rows.reduce((sum, r) => sum + r.hit_win_count, 0);
  const overallPct = totalRaces > 0 ? (totalHits / totalRaces) * 100 : 0;

  return (
    <div>
      <div className="mb-4 rounded-lg bg-blue-50 px-4 py-3">
        <p className="text-xs text-blue-700">
          直近{rows.length}日間の1着予想的中率（自動集計、保証ではありません）
        </p>
        <p className="text-2xl font-bold text-blue-900">
          {overallPct.toFixed(1)}%
          <span className="ml-2 text-sm font-normal text-blue-700">
            ({totalHits}/{totalRaces}レース)
          </span>
        </p>
      </div>
      <ul className="space-y-1">
        {rows.map((r) => (
          <li key={r.date} className="flex items-center gap-3 text-sm">
            <span className="w-24 text-gray-500">{r.date}</span>
            <span className="h-2 flex-1 rounded bg-gray-100">
              <span
                className="block h-2 rounded bg-blue-500"
                style={{ width: `${Math.min(100, r.accuracy_win_pct)}%` }}
              />
            </span>
            <span className="w-28 text-right text-gray-700">
              {r.accuracy_win_pct.toFixed(1)}% ({r.hit_win_count}/{r.total_races})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
