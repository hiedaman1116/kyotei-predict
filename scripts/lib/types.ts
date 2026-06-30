// BoatraceOpenAPI (https://github.com/BoatraceOpenAPI) のレスポンス型定義
// 非公式APIのため、値はnullになり得る前提でoptional/null許容にしている

export interface ProgramBoat {
  racer_boat_number: number;
  racer_name: string | null;
  racer_number: number | null;
  racer_class_number: number | null;
  racer_branch_number: number | null;
  racer_birthplace_number: number | null;
  racer_age: number | null;
  racer_weight: number | null;
  racer_flying_count: number | null;
  racer_late_count: number | null;
  racer_average_start_timing: number | null;
  racer_national_top_1_percent: number | null;
  racer_national_top_2_percent: number | null;
  racer_national_top_3_percent: number | null;
  racer_local_top_1_percent: number | null;
  racer_local_top_2_percent: number | null;
  racer_local_top_3_percent: number | null;
  racer_assigned_motor_number: number | null;
  racer_assigned_motor_top_2_percent: number | null;
  racer_assigned_motor_top_3_percent: number | null;
  racer_assigned_boat_number: number | null;
  racer_assigned_boat_top_2_percent: number | null;
  racer_assigned_boat_top_3_percent: number | null;
}

export interface ProgramRace {
  race_date: string;
  race_stadium_number: number;
  race_number: number;
  race_closed_at: string | null;
  race_grade_number: number | null;
  race_title: string | null;
  race_subtitle: string | null;
  race_distance: number | null;
  boats: ProgramBoat[];
}

export interface ProgramsResponse {
  programs: ProgramRace[];
}

export interface PreviewBoat {
  racer_boat_number: number;
  racer_course_number: number | null;
  racer_start_timing: number | null;
  racer_weight: number | null;
  racer_weight_adjustment: number | null;
  racer_exhibition_time: number | null;
  racer_tilt_adjustment: number | null;
}

export interface PreviewRace {
  race_date: string;
  race_stadium_number: number;
  race_number: number;
  race_wind: number | null;
  race_wind_direction_number: number | null;
  race_wave: number | null;
  race_weather_number: number | null;
  race_temperature: number | null;
  race_water_temperature: number | null;
  // previewsのboatsはboat_number文字列をキーにしたオブジェクト（配列ではない）
  boats: Record<string, PreviewBoat>;
}

export interface PreviewsResponse {
  previews: PreviewRace[];
}

export interface ResultBoat {
  racer_boat_number: number;
  racer_course_number: number | null;
  racer_start_timing: number | null;
  racer_place_number: number | null;
  racer_number: number | null;
  racer_name: string | null;
}

export interface Payout {
  combination: string;
  payout: number;
}

export interface ResultRace {
  race_date: string;
  race_stadium_number: number;
  race_number: number;
  race_wind: number | null;
  race_wind_direction_number: number | null;
  race_wave: number | null;
  race_weather_number: number | null;
  race_temperature: number | null;
  race_water_temperature: number | null;
  race_technique_number: number | null;
  boats: ResultBoat[];
  payouts: {
    trifecta: Payout[];
    trio: Payout[];
    exacta: Payout[];
    quinella: Payout[];
    quinella_place: Payout[];
    win: Payout[];
    place: Payout[];
  };
}

export interface ResultsResponse {
  results: ResultRace[];
}
