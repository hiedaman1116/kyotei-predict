import "./lib/env";
import { fetchResults } from "./lib/boatrace-api";
import { supabaseAdmin } from "./lib/supabase-admin";
import type { Payout } from "./lib/types";

async function main() {
  const data = await fetchResults();
  console.log(`取得した結果レース数: ${data.results.length}`);

  let updated = 0;
  let skipped = 0;

  for (const result of data.results) {
    // まだ決着していないレース（全艇のplace_numberがnull）はスキップ
    const hasFinished = result.boats.some((b) => b.racer_place_number != null);
    if (!hasFinished) {
      skipped++;
      continue;
    }

    const { data: raceRow, error: raceError } = await supabaseAdmin
      .from("races")
      .select("id")
      .eq("race_date", result.race_date)
      .eq("stadium_number", result.race_stadium_number)
      .eq("race_number", result.race_number)
      .maybeSingle();

    if (raceError) throw new Error(`races検索失敗: ${raceError.message}`);
    if (!raceRow) {
      skipped++;
      continue;
    }

    const resultRows = result.boats.map((b) => ({
      race_id: raceRow.id,
      boat_number: b.racer_boat_number,
      finish_position: b.racer_place_number,
      course_number: b.racer_course_number,
      start_timing: b.racer_start_timing,
    }));
    const { error: resultError } = await supabaseAdmin
      .from("race_results")
      .upsert(resultRows, { onConflict: "race_id,boat_number" });
    if (resultError) throw new Error(`race_results upsert失敗: ${resultError.message}`);

    const payoutRows: { race_id: string; bet_type: string; combination: string; payout: number }[] = [];
    const betTypes: [string, Payout[]][] = Object.entries(result.payouts);
    for (const [betType, payouts] of betTypes) {
      for (const p of payouts) {
        payoutRows.push({
          race_id: raceRow.id,
          bet_type: betType,
          combination: p.combination,
          payout: p.payout,
        });
      }
    }
    if (payoutRows.length > 0) {
      // race_payoutsはユニーク制約がないため、既存分を削除してから挿入
      const { error: deleteError } = await supabaseAdmin
        .from("race_payouts")
        .delete()
        .eq("race_id", raceRow.id);
      if (deleteError) throw new Error(`race_payouts削除失敗: ${deleteError.message}`);

      const { error: payoutError } = await supabaseAdmin.from("race_payouts").insert(payoutRows);
      if (payoutError) throw new Error(`race_payouts insert失敗: ${payoutError.message}`);
    }

    const { error: statusError } = await supabaseAdmin
      .from("races")
      .update({ status: "result_available" })
      .eq("id", raceRow.id);
    if (statusError) throw new Error(`races status更新失敗: ${statusError.message}`);

    updated++;
  }

  console.log(`完了: updated=${updated}, skipped(未決着/races未登録)=${skipped}`);
}

main().catch((err) => {
  console.error("fetch-results failed:", err);
  process.exit(1);
});
