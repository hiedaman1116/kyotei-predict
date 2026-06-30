import "./lib/env";
import { fetchPrograms } from "./lib/boatrace-api";
import { supabaseAdmin } from "./lib/supabase-admin";

async function main() {
  const data = await fetchPrograms();
  console.log(`取得したレース数: ${data.programs.length}`);

  let racerCount = 0;
  let raceCount = 0;
  let entryCount = 0;

  for (const program of data.programs) {
    // 1. 選手マスタをupsert
    const racerRows = program.boats
      .filter((b) => b.racer_number != null)
      .map((b) => ({
        racer_number: b.racer_number,
        name: b.racer_name ?? "不明",
        class_number: b.racer_class_number,
        branch_number: b.racer_branch_number,
        birthplace_number: b.racer_birthplace_number,
        updated_at: new Date().toISOString(),
      }));
    if (racerRows.length > 0) {
      const { error } = await supabaseAdmin.from("racers").upsert(racerRows, {
        onConflict: "racer_number",
      });
      if (error) throw new Error(`racers upsert失敗: ${error.message}`);
      racerCount += racerRows.length;
    }

    // 2. レース本体をupsert
    const { data: raceRow, error: raceError } = await supabaseAdmin
      .from("races")
      .upsert(
        {
          race_date: program.race_date,
          stadium_number: program.race_stadium_number,
          race_number: program.race_number,
          race_grade_number: program.race_grade_number,
          race_title: program.race_title,
          race_subtitle: program.race_subtitle,
          race_distance: program.race_distance,
          race_closed_at: program.race_closed_at ? program.race_closed_at + "+09:00" : null,
          status: "scheduled",
        },
        { onConflict: "race_date,stadium_number,race_number" },
      )
      .select("id")
      .single();
    if (raceError || !raceRow) {
      throw new Error(`races upsert失敗: ${raceError?.message}`);
    }
    raceCount++;

    // 3. 出走エントリーをupsert
    const entryRows = program.boats.map((b) => ({
      race_id: raceRow.id,
      boat_number: b.racer_boat_number,
      racer_number: b.racer_number,
      racer_age: b.racer_age,
      racer_weight: b.racer_weight,
      racer_flying_count: b.racer_flying_count,
      racer_late_count: b.racer_late_count,
      racer_average_start_timing: b.racer_average_start_timing,
      national_top1_pct: b.racer_national_top_1_percent,
      national_top2_pct: b.racer_national_top_2_percent,
      national_top3_pct: b.racer_national_top_3_percent,
      local_top1_pct: b.racer_local_top_1_percent,
      local_top2_pct: b.racer_local_top_2_percent,
      local_top3_pct: b.racer_local_top_3_percent,
      motor_number: b.racer_assigned_motor_number,
      motor_top2_pct: b.racer_assigned_motor_top_2_percent,
      motor_top3_pct: b.racer_assigned_motor_top_3_percent,
      boat_top2_pct: b.racer_assigned_boat_top_2_percent,
      boat_top3_pct: b.racer_assigned_boat_top_3_percent,
    }));
    const { error: entryError } = await supabaseAdmin
      .from("race_entries")
      .upsert(entryRows, { onConflict: "race_id,boat_number" });
    if (entryError) throw new Error(`race_entries upsert失敗: ${entryError.message}`);
    entryCount += entryRows.length;
  }

  console.log(`完了: races=${raceCount}, race_entries=${entryCount}, racers=${racerCount}`);
}

main().catch((err) => {
  console.error("fetch-programs failed:", err);
  process.exit(1);
});
