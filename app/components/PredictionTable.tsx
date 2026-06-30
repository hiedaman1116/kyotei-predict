import type { RaceEntryDetail, PredictionEntryDetail } from "../lib/queries";

export function PredictionTable({
  entries,
  predictionEntries,
}: {
  entries: RaceEntryDetail[];
  predictionEntries: PredictionEntryDetail[];
}) {
  const rankByBoat = new Map(predictionEntries.map((p) => [p.boat_number, p.predicted_rank]));
  const hasPrediction = predictionEntries.length > 0;

  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-gray-200 text-left text-xs text-gray-500">
          <th className="py-2">艇</th>
          <th className="py-2">選手</th>
          <th className="py-2">全国1着率</th>
          <th className="py-2">当地1着率</th>
          <th className="py-2">モーター2連率</th>
          <th className="py-2">予想</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((e) => {
          const rank = rankByBoat.get(e.boat_number);
          return (
            <tr key={e.boat_number} className="border-b border-gray-100">
              <td className="py-2 font-semibold">{e.boat_number}</td>
              <td className="py-2">
                {e.racer_name}
                {e.class_number ? (
                  <span className="ml-1 text-xs text-gray-400">{classLabel(e.class_number)}</span>
                ) : null}
              </td>
              <td className="py-2">{e.national_top1_pct?.toFixed(2) ?? "-"}</td>
              <td className="py-2">{e.local_top1_pct?.toFixed(2) ?? "-"}</td>
              <td className="py-2">{e.motor_top2_pct?.toFixed(2) ?? "-"}</td>
              <td className="py-2">
                {rank === 1 ? (
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                    1位予想
                  </span>
                ) : hasPrediction ? (
                  <span className="text-xs text-gray-400">🔒 note限定</span>
                ) : (
                  <span className="text-xs text-gray-400">準備中</span>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function classLabel(classNumber: number): string {
  const labels: Record<number, string> = { 1: "A1", 2: "A2", 3: "B1", 4: "B2" };
  return labels[classNumber] ?? "";
}
