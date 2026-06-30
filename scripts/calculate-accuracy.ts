import "./lib/env";
import { supabaseAdmin } from "./lib/supabase-admin";
import { todayJst } from "./lib/date";

const ENGINE_VERSION = "v1-weighted-score";

async function main() {
  const date = todayJst();

  const { data: races, error: racesError } = await supabaseAdmin
    .from("races")
    .select("id")
    .eq("race_date", date)
    .eq("status", "result_available");
  if (racesError) throw new Error(`races取得失敗: ${racesError.message}`);
  if (!races || races.length === 0) {
    console.log(`集計対象レースなし (${date})`);
    return;
  }

  let totalRaces = 0;
  let hitWinCount = 0;

  for (const race of races) {
    const { data: prediction, error: predictionError } = await supabaseAdmin
      .from("predictions")
      .select("id")
      .eq("race_id", race.id)
      .eq("engine_version", ENGINE_VERSION)
      .maybeSingle();
    if (predictionError) throw new Error(`predictions取得失敗: ${predictionError.message}`);
    if (!prediction) continue;

    const { data: topEntry, error: topEntryError } = await supabaseAdmin
      .from("prediction_entries")
      .select("boat_number")
      .eq("prediction_id", prediction.id)
      .eq("predicted_rank", 1)
      .maybeSingle();
    if (topEntryError) throw new Error(`prediction_entries取得失敗: ${topEntryError.message}`);
    if (!topEntry) continue;

    const { data: winner, error: winnerError } = await supabaseAdmin
      .from("race_results")
      .select("boat_number")
      .eq("race_id", race.id)
      .eq("finish_position", 1)
      .maybeSingle();
    if (winnerError) throw new Error(`race_results取得失敗: ${winnerError.message}`);
    if (!winner) continue;

    totalRaces++;
    if (topEntry.boat_number === winner.boat_number) hitWinCount++;
  }

  if (totalRaces === 0) {
    console.log(`予想と結果が揃ったレースがありませんでした (${date})`);
    return;
  }

  const accuracyWinPct = (hitWinCount / totalRaces) * 100;

  const { error: upsertError } = await supabaseAdmin.from("prediction_accuracy_daily").upsert(
    {
      date,
      total_races: totalRaces,
      hit_win_count: hitWinCount,
      accuracy_win_pct: accuracyWinPct,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "date" },
  );
  if (upsertError) throw new Error(`prediction_accuracy_daily upsert失敗: ${upsertError.message}`);

  console.log(
    `的中率集計完了 (${date}): ${hitWinCount}/${totalRaces} = ${accuracyWinPct.toFixed(1)}%`,
  );
}

main().catch((err) => {
  console.error("calculate-accuracy failed:", err);
  process.exit(1);
});
