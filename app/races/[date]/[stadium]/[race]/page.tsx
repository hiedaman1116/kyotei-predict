import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "../../../../lib/supabase-client";
import { getRaceDetail } from "../../../../lib/queries";
import { PredictionTable } from "../../../../components/PredictionTable";
import { PremiumCTA } from "../../../../components/PremiumCTA";

export const dynamic = "force-dynamic";

export default async function RaceDetailPage({
  params,
}: {
  params: Promise<{ date: string; stadium: string; race: string }>;
}) {
  const { date, stadium, race } = await params;

  const { data: raceRow, error } = await supabase
    .from("races")
    .select("id")
    .eq("race_date", date)
    .eq("stadium_number", Number(stadium))
    .eq("race_number", Number(race))
    .maybeSingle();
  if (error) throw new Error(`races検索失敗: ${error.message}`);
  if (!raceRow) notFound();

  const detail = await getRaceDetail(raceRow.id);
  if (!detail) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <Link href={`/races/${date}`} className="text-sm text-gray-500">
        ← レース一覧へ
      </Link>
      <h1 className="mt-2 text-lg font-bold">
        {detail.race.stadium_name} {detail.race.race_number}R
      </h1>
      {detail.race.race_title ? (
        <p className="text-sm text-gray-500">
          {detail.race.race_title} {detail.race.race_subtitle}
        </p>
      ) : null}

      <div className="mt-4 overflow-x-auto rounded-lg bg-white p-4">
        <PredictionTable entries={detail.entries} predictionEntries={detail.predictionEntries} />
      </div>

      <div className="mt-4">
        <PremiumCTA />
      </div>
    </div>
  );
}
