import "./lib/env";
import { supabaseAdmin } from "./lib/supabase-admin";
import { calculateRaceScores } from "./lib/scoring/calculate-score";
import { todayJst } from "./lib/date";

const ENGINE_VERSION = "v1-weighted-score";

async function main() {
  const date = todayJst();

  const { data: races, error: racesError } = await supabaseAdmin
    .from("races")
    .select("id, race_number, stadium_number")
    .eq("race_date", date)
    .neq("status", "result_available");
  if (racesError) throw new Error(`races取得失敗: ${racesError.message}`);
  if (!races || races.length === 0) {
    console.log(`対象レースなし (${date})`);
    return;
  }

  let generated = 0;

  for (const race of races) {
    const [{ data: entries, error: entriesError }, { data: previews, error: previewsError }] =
      await Promise.all([
        supabaseAdmin
          .from("race_entries")
          .select(
            "boat_number, national_top1_pct, local_top1_pct, motor_top2_pct, boat_top2_pct, racer_average_start_timing, racer_flying_count, racer_late_count",
          )
          .eq("race_id", race.id),
        supabaseAdmin
          .from("race_previews")
          .select("boat_number, course_number, exhibition_time, start_timing")
          .eq("race_id", race.id),
      ]);
    if (entriesError) throw new Error(`race_entries取得失敗: ${entriesError.message}`);
    if (previewsError) throw new Error(`race_previews取得失敗: ${previewsError.message}`);
    if (!entries || entries.length === 0) continue;

    const scored = calculateRaceScores(entries, previews ?? []);
    const ranked = [...scored].sort((a, b) => b.score - a.score);
    const rankByBoat = new Map(ranked.map((s, i) => [s.boat_number, i + 1]));

    const { data: predictionRow, error: predictionError } = await supabaseAdmin
      .from("predictions")
      .upsert(
        {
          race_id: race.id,
          engine_version: ENGINE_VERSION,
          generated_at: new Date().toISOString(),
          is_published: true,
        },
        { onConflict: "race_id,engine_version" },
      )
      .select("id")
      .single();
    if (predictionError || !predictionRow) {
      throw new Error(`predictions upsert失敗: ${predictionError?.message}`);
    }

    // 再生成のため既存entryを削除してから挿入し直す
    const { error: deleteError } = await supabaseAdmin
      .from("prediction_entries")
      .delete()
      .eq("prediction_id", predictionRow.id);
    if (deleteError) throw new Error(`prediction_entries削除失敗: ${deleteError.message}`);

    const entryRows = scored.map((s) => ({
      prediction_id: predictionRow.id,
      boat_number: s.boat_number,
      score: s.score,
      predicted_rank: rankByBoat.get(s.boat_number),
      score_breakdown: s.breakdown,
    }));
    const { error: insertError } = await supabaseAdmin
      .from("prediction_entries")
      .insert(entryRows);
    if (insertError) throw new Error(`prediction_entries insert失敗: ${insertError.message}`);

    generated++;
  }

  console.log(`予想生成完了: ${generated}件 (${date})`);
}

main().catch((err) => {
  console.error("generate-predictions failed:", err);
  process.exit(1);
});
