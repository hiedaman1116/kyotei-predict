import Link from "next/link";
import { getRacesByDate } from "../../lib/queries";
import { StadiumAccordion } from "../../components/StadiumAccordion";
import { PremiumCTA } from "../../components/PremiumCTA";

export const dynamic = "force-dynamic";

function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default async function RacesByDatePage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const races = await getRacesByDate(date);

  const byStadium = new Map<number, typeof races>();
  for (const race of races) {
    const list = byStadium.get(race.stadium_number) ?? [];
    list.push(race);
    byStadium.set(race.stadium_number, list);
  }

  // 各場の一番早いレース締切時刻順に並べる
  const sortedStadiums = [...byStadium.entries()].sort(([, a], [, b]) => {
    const earliest = (list: typeof races) =>
      Math.min(...list.map((r) => r.race_closed_at ? new Date(r.race_closed_at).getTime() : Infinity));
    return earliest(a) - earliest(b);
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <header className="mb-5 flex items-center justify-between">
        <Link href="/accuracy" className="text-sm font-medium text-blue-300">
          的中率を見る →
        </Link>
        <div className="flex gap-3 text-sm">
          <Link href={`/races/${shiftDate(date, -1)}`} className="text-slate-400">
            ← 前日
          </Link>
          <span className="font-bold text-white">{date}</span>
          <Link href={`/races/${shiftDate(date, 1)}`} className="text-slate-400">
            翌日 →
          </Link>
        </div>
      </header>

      {races.length === 0 ? (
        <p className="rounded-lg bg-white p-6 text-center text-sm text-gray-500">
          この日の開催データはまだありません。
        </p>
      ) : (
        <div className="space-y-3">
          {sortedStadiums.map(([stadiumNumber, list]) => (
            <StadiumAccordion
              key={stadiumNumber}
              stadiumNumber={stadiumNumber}
              stadiumName={list[0].stadium_name}
              races={list}
              date={date}
            />
          ))}
        </div>
      )}

      <div className="mt-6">
        <PremiumCTA />
      </div>
    </div>
  );
}
