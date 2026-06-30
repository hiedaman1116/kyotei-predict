import Link from "next/link";
import type { RaceListItem } from "../lib/queries";

function formatTime(iso: string | null): string {
  if (!iso) return "--:--";
  const d = new Date(iso);
  return d.toLocaleTimeString("ja-JP", {
    timeZone: "Asia/Tokyo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function RaceCard({ race, date }: { race: RaceListItem; date: string }) {
  return (
    <Link
      href={`/races/${date}/${race.stadium_number}/${race.race_number}`}
      className="flex items-center justify-between rounded-lg px-4 py-3 transition-colors hover:bg-white/10"
      style={{background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)"}}
    >
      <div>
        <p className="text-sm font-semibold text-white">
          {race.race_number}R
          {race.race_title ? <span className="ml-2 text-xs font-normal text-slate-300">{race.race_title}</span> : null}
        </p>
        <p className="text-xs text-slate-400">
          締切 {formatTime(race.race_closed_at)}
        </p>
      </div>
      {race.top_pick_boat_number ? (
        <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{background: "linear-gradient(90deg, #2563eb, #1d4ed8)"}}>
          {race.top_pick_boat_number}号艇
        </span>
      ) : (
        <span className="text-xs text-slate-500">準備中</span>
      )}
    </Link>
  );
}
