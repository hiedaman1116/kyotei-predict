import "./lib/env";
import { fetchPreviews } from "./lib/boatrace-api";
import { supabaseAdmin } from "./lib/supabase-admin";

async function main() {
  const data = await fetchPreviews();
  console.log(`取得した直前情報レース数: ${data.previews.length}`);

  let updated = 0;
  let skipped = 0;

  for (const preview of data.previews) {
    const { data: raceRow, error: raceError } = await supabaseAdmin
      .from("races")
      .select("id")
      .eq("race_date", preview.race_date)
      .eq("stadium_number", preview.race_stadium_number)
      .eq("race_number", preview.race_number)
      .maybeSingle();

    if (raceError) throw new Error(`races検索失敗: ${raceError.message}`);
    if (!raceRow) {
      // programs取得ジョブが先に走っていない場合はスキップ（後続の実行で解決される）
      skipped++;
      continue;
    }

    const previewBoats = Object.values(preview.boats);
    const rows = previewBoats.map((b) => ({
      race_id: raceRow.id,
      boat_number: b.racer_boat_number,
      course_number: b.racer_course_number,
      start_timing: b.racer_start_timing,
      exhibition_time: b.racer_exhibition_time,
      tilt_adjustment: b.racer_tilt_adjustment,
      weight_adjustment: b.racer_weight_adjustment,
      wind_speed: preview.race_wind,
      wind_direction: preview.race_wind_direction_number,
      wave_height: preview.race_wave,
      weather_number: preview.race_weather_number,
      temperature: preview.race_temperature,
      water_temperature: preview.race_water_temperature,
      fetched_at: new Date().toISOString(),
    }));

    const { error: previewError } = await supabaseAdmin
      .from("race_previews")
      .upsert(rows, { onConflict: "race_id,boat_number" });
    if (previewError) throw new Error(`race_previews upsert失敗: ${previewError.message}`);
    updated++;
  }

  console.log(`完了: updated=${updated}, skipped(races未登録)=${skipped}`);
}

main().catch((err) => {
  console.error("fetch-previews failed:", err);
  process.exit(1);
});
