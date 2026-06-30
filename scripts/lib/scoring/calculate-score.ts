import weightsConfig from "./weights.json";
import { percentToUnit, rankToScore, startTimingToScore } from "./normalize";

export interface ScoringEntryInput {
  boat_number: number;
  national_top1_pct: number | null;
  local_top1_pct: number | null;
  motor_top2_pct: number | null;
  boat_top2_pct: number | null;
  racer_average_start_timing: number | null;
  racer_flying_count: number | null;
  racer_late_count: number | null;
}

export interface ScoringPreviewInput {
  boat_number: number;
  course_number: number | null;
  exhibition_time: number | null;
  start_timing: number | null;
}

export interface ScoreBreakdown {
  course_term: number;
  national_win_rate_term: number;
  local_win_rate_term: number;
  motor_top2_term: number;
  boat_top2_term: number;
  exhibition_rank_term: number;
  start_timing_term: number;
  flying_penalty: number;
  late_penalty: number;
  course_used: number;
  exhibition_rank_used: number | null;
  start_timing_used: number | null;
}

export interface ScoredEntry {
  boat_number: number;
  score: number;
  breakdown: ScoreBreakdown;
}

const { courseAdvantageByCourse, weights, penalties, startTimingRange } = weightsConfig;

function courseAdvantage(courseNumber: number): number {
  const idx = clampIndex(courseNumber - 1, courseAdvantageByCourse.length);
  return courseAdvantageByCourse[idx];
}

function clampIndex(idx: number, length: number): number {
  if (idx < 0) return 0;
  if (idx >= length) return length - 1;
  return idx;
}

// 6艇分のentries/previewsを受け取り、艇ごとのスコアと内訳を返す。
// previewsが未到着のentryはコース番号を艇番号で代用し、展示タイムは中立値(0.5)を使う。
export function calculateRaceScores(
  entries: ScoringEntryInput[],
  previews: ScoringPreviewInput[],
): ScoredEntry[] {
  const previewByBoat = new Map(previews.map((p) => [p.boat_number, p]));

  // 展示タイムの順位付け（取得できている艇のみ対象）
  const exhibitionTimes = previews
    .filter((p) => p.exhibition_time != null && p.exhibition_time > 0)
    .map((p) => ({ boat_number: p.boat_number, time: p.exhibition_time as number }))
    .sort((a, b) => a.time - b.time);
  const exhibitionRankByBoat = new Map(
    exhibitionTimes.map((e, i) => [e.boat_number, i + 1]),
  );

  return entries.map((entry) => {
    const preview = previewByBoat.get(entry.boat_number);
    const courseUsed = preview?.course_number ?? entry.boat_number;

    const exhibitionRank = exhibitionRankByBoat.get(entry.boat_number) ?? null;
    const exhibitionTerm =
      exhibitionRank != null
        ? rankToScore(exhibitionRank, exhibitionTimes.length || 6) * weights.exhibitionRank
        : 0.5 * weights.exhibitionRank;

    const startTimingUsed = preview?.start_timing ?? entry.racer_average_start_timing;
    const startTimingTerm =
      startTimingToScore(startTimingUsed, startTimingRange.best, startTimingRange.worst) *
      weights.startTiming;

    const courseTerm = courseAdvantage(courseUsed) * weights.course;
    const nationalTerm = percentToUnit(entry.national_top1_pct) * weights.nationalWinRate;
    const localTerm = percentToUnit(entry.local_top1_pct) * weights.localWinRate;
    const motorTerm = percentToUnit(entry.motor_top2_pct) * weights.motorTop2;
    const boatTerm = percentToUnit(entry.boat_top2_pct) * weights.boatTop2;

    const flyingPenalty = (entry.racer_flying_count ?? 0) > 0 ? penalties.flying : 0;
    const latePenalty = (entry.racer_late_count ?? 0) > 0 ? penalties.late : 0;

    const score =
      courseTerm +
      nationalTerm +
      localTerm +
      motorTerm +
      boatTerm +
      exhibitionTerm +
      startTimingTerm -
      flyingPenalty -
      latePenalty;

    const breakdown: ScoreBreakdown = {
      course_term: courseTerm,
      national_win_rate_term: nationalTerm,
      local_win_rate_term: localTerm,
      motor_top2_term: motorTerm,
      boat_top2_term: boatTerm,
      exhibition_rank_term: exhibitionTerm,
      start_timing_term: startTimingTerm,
      flying_penalty: flyingPenalty,
      late_penalty: latePenalty,
      course_used: courseUsed,
      exhibition_rank_used: exhibitionRank,
      start_timing_used: startTimingUsed,
    };

    return { boat_number: entry.boat_number, score, breakdown };
  });
}
