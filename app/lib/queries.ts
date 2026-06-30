import { supabase } from "./supabase-client";

export interface RaceListItem {
  id: string;
  race_number: number;
  race_title: string | null;
  race_closed_at: string | null;
  status: string;
  stadium_number: number;
  stadium_name: string;
  top_pick_boat_number: number | null;
}

export interface RaceEntryDetail {
  boat_number: number;
  racer_name: string;
  class_number: number | null;
  national_top1_pct: number | null;
  local_top1_pct: number | null;
  motor_top2_pct: number | null;
}

export interface PredictionEntryDetail {
  boat_number: number;
  score: number;
  predicted_rank: number | null;
}

export interface RaceDetail {
  race: {
    id: string;
    race_number: number;
    race_title: string | null;
    race_subtitle: string | null;
    stadium_number: number;
    stadium_name: string;
    race_closed_at: string | null;
  };
  entries: RaceEntryDetail[];
  predictionEntries: PredictionEntryDetail[];
}

export interface AccuracyDailyRow {
  date: string;
  total_races: number;
  hit_win_count: number;
  accuracy_win_pct: number;
}

export async function getRacesByDate(date: string): Promise<RaceListItem[]> {
  const { data: races, error } = await supabase
    .from("races")
    .select("id, race_number, race_title, race_closed_at, status, stadium_number, stadiums(name)")
    .eq("race_date", date)
    .order("stadium_number")
    .order("race_number");
  if (error) throw new Error(`races取得失敗: ${error.message}`);
  if (!races || races.length === 0) return [];

  const raceIds = races.map((r) => r.id);
  const { data: predictions, error: predictionError } = await supabase
    .from("predictions")
    .select("race_id, id, prediction_entries(boat_number, predicted_rank)")
    .in("race_id", raceIds)
    .eq("is_published", true);
  if (predictionError) throw new Error(`predictions取得失敗: ${predictionError.message}`);

  const topPickByRace = new Map<string, number>();
  for (const p of predictions ?? []) {
    const top = p.prediction_entries?.find((e) => e.predicted_rank === 1);
    if (top) topPickByRace.set(p.race_id, top.boat_number);
  }

  return races.map((r) => ({
    id: r.id,
    race_number: r.race_number,
    race_title: r.race_title,
    race_closed_at: r.race_closed_at,
    status: r.status,
    stadium_number: r.stadium_number,
    // @ts-expect-error supabase-jsの型推論ではネスト先が配列扱いになるが実際は単一オブジェクト
    stadium_name: r.stadiums?.name ?? "不明",
    top_pick_boat_number: topPickByRace.get(r.id) ?? null,
  }));
}

export async function getRaceDetail(raceId: string): Promise<RaceDetail | null> {
  const { data: race, error: raceError } = await supabase
    .from("races")
    .select(
      "id, race_number, race_title, race_subtitle, race_closed_at, stadium_number, stadiums(name)",
    )
    .eq("id", raceId)
    .maybeSingle();
  if (raceError) throw new Error(`races取得失敗: ${raceError.message}`);
  if (!race) return null;

  const { data: entries, error: entriesError } = await supabase
    .from("race_entries")
    .select("boat_number, national_top1_pct, local_top1_pct, motor_top2_pct, racers(name, class_number)")
    .eq("race_id", raceId)
    .order("boat_number");
  if (entriesError) throw new Error(`race_entries取得失敗: ${entriesError.message}`);

  const { data: prediction, error: predictionError } = await supabase
    .from("predictions")
    .select("id, prediction_entries(boat_number, score, predicted_rank)")
    .eq("race_id", raceId)
    .eq("is_published", true)
    .maybeSingle();
  if (predictionError) throw new Error(`predictions取得失敗: ${predictionError.message}`);

  return {
    race: {
      id: race.id,
      race_number: race.race_number,
      race_title: race.race_title,
      race_subtitle: race.race_subtitle,
      race_closed_at: race.race_closed_at,
      stadium_number: race.stadium_number,
      // @ts-expect-error supabase-jsの型推論ではネスト先が配列扱いになるが実際は単一オブジェクト
      stadium_name: race.stadiums?.name ?? "不明",
    },
    entries: (entries ?? []).map((e) => ({
      boat_number: e.boat_number,
      // @ts-expect-error supabase-jsの型推論ではネスト先が配列扱いになるが実際は単一オブジェクト
      racer_name: e.racers?.name ?? "不明",
      // @ts-expect-error supabase-jsの型推論ではネスト先が配列扱いになるが実際は単一オブジェクト
      class_number: e.racers?.class_number ?? null,
      national_top1_pct: e.national_top1_pct,
      local_top1_pct: e.local_top1_pct,
      motor_top2_pct: e.motor_top2_pct,
    })),
    predictionEntries: prediction?.prediction_entries ?? [],
  };
}

export async function getAccuracyHistory(limit = 30): Promise<AccuracyDailyRow[]> {
  const { data, error } = await supabase
    .from("prediction_accuracy_daily")
    .select("date, total_races, hit_win_count, accuracy_win_pct")
    .order("date", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`prediction_accuracy_daily取得失敗: ${error.message}`);
  return data ?? [];
}
