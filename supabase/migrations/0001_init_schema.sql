-- 競艇予想PWA 初期スキーマ

create table stadiums (
  stadium_number smallint primary key,
  name text not null,
  prefecture text
);

create table racers (
  racer_number integer primary key,
  name text not null,
  class_number smallint,
  branch_number smallint,
  birthplace_number smallint,
  updated_at timestamptz default now()
);

create table races (
  id uuid primary key default gen_random_uuid(),
  race_date date not null,
  stadium_number smallint references stadiums(stadium_number),
  race_number smallint not null,
  race_grade_number smallint,
  race_title text,
  race_subtitle text,
  race_distance smallint,
  race_closed_at timestamptz,
  status text not null default 'scheduled',
  created_at timestamptz default now(),
  unique(race_date, stadium_number, race_number)
);

create table race_entries (
  id uuid primary key default gen_random_uuid(),
  race_id uuid references races(id) on delete cascade,
  boat_number smallint not null,
  racer_number integer references racers(racer_number),
  racer_age smallint,
  racer_weight numeric,
  racer_flying_count smallint,
  racer_late_count smallint,
  racer_average_start_timing numeric,
  national_top1_pct numeric,
  national_top2_pct numeric,
  national_top3_pct numeric,
  local_top1_pct numeric,
  local_top2_pct numeric,
  local_top3_pct numeric,
  motor_number smallint,
  motor_top2_pct numeric,
  motor_top3_pct numeric,
  boat_top2_pct numeric,
  boat_top3_pct numeric,
  unique(race_id, boat_number)
);

create table race_previews (
  id uuid primary key default gen_random_uuid(),
  race_id uuid references races(id) on delete cascade,
  boat_number smallint not null,
  course_number smallint,
  start_timing numeric,
  exhibition_time numeric,
  tilt_adjustment numeric,
  weight_adjustment numeric,
  wind_speed numeric,
  wind_direction smallint,
  wave_height numeric,
  weather_number smallint,
  temperature numeric,
  water_temperature numeric,
  fetched_at timestamptz default now(),
  unique(race_id, boat_number)
);

create table race_results (
  id uuid primary key default gen_random_uuid(),
  race_id uuid references races(id) on delete cascade,
  boat_number smallint not null,
  finish_position smallint,
  course_number smallint,
  start_timing numeric,
  status text,
  unique(race_id, boat_number)
);

create table race_payouts (
  id uuid primary key default gen_random_uuid(),
  race_id uuid references races(id) on delete cascade,
  bet_type text not null,
  combination text,
  payout integer
);

create table predictions (
  id uuid primary key default gen_random_uuid(),
  race_id uuid references races(id) on delete cascade,
  engine_version text not null,
  generated_at timestamptz default now(),
  is_published boolean default false,
  unique(race_id, engine_version)
);

create table prediction_entries (
  id uuid primary key default gen_random_uuid(),
  prediction_id uuid references predictions(id) on delete cascade,
  boat_number smallint not null,
  score numeric not null,
  predicted_rank smallint,
  score_breakdown jsonb
);

create table prediction_accuracy_daily (
  date date primary key,
  total_races integer,
  hit_win_count integer,
  accuracy_win_pct numeric,
  updated_at timestamptz default now()
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz default now()
);

create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  provider text not null,
  provider_customer_id text,
  provider_subscription_id text,
  status text not null,
  current_period_end timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 公開読み取り用インデックス
create index idx_races_date on races(race_date);
create index idx_race_entries_race_id on race_entries(race_id);
create index idx_race_previews_race_id on race_previews(race_id);
create index idx_race_results_race_id on race_results(race_id);
create index idx_predictions_race_id on predictions(race_id);
create index idx_prediction_entries_prediction_id on prediction_entries(prediction_id);

-- RLS: フェーズ3で無料部分を読み取り専用公開する想定
alter table races enable row level security;
alter table race_entries enable row level security;
alter table race_previews enable row level security;
alter table race_results enable row level security;
alter table race_payouts enable row level security;
alter table predictions enable row level security;
alter table prediction_entries enable row level security;
alter table prediction_accuracy_daily enable row level security;
alter table stadiums enable row level security;
alter table racers enable row level security;

create policy "public read" on races for select using (true);
create policy "public read" on race_entries for select using (true);
create policy "public read" on race_previews for select using (true);
create policy "public read" on race_results for select using (true);
create policy "public read" on race_payouts for select using (true);
create policy "public read" on predictions for select using (is_published = true);
create policy "public read" on prediction_entries for select using (
  exists (select 1 from predictions p where p.id = prediction_entries.prediction_id and p.is_published = true)
);
create policy "public read" on prediction_accuracy_daily for select using (true);
create policy "public read" on stadiums for select using (true);
create policy "public read" on racers for select using (true);

alter table profiles enable row level security;
alter table subscriptions enable row level security;

create policy "self read" on profiles for select using (auth.uid() = id);
create policy "self read" on subscriptions for select using (auth.uid() = user_id);

-- 競艇場マスタ（全24場、固定データ）
insert into stadiums (stadium_number, name, prefecture) values
  (1, '桐生', '群馬県'),
  (2, '戸田', '埼玉県'),
  (3, '江戸川', '東京都'),
  (4, '平和島', '東京都'),
  (5, '多摩川', '東京都'),
  (6, '浜名湖', '静岡県'),
  (7, '蒲郡', '愛知県'),
  (8, '常滑', '愛知県'),
  (9, '津', '三重県'),
  (10, '三国', '福井県'),
  (11, 'びわこ', '滋賀県'),
  (12, '住之江', '大阪府'),
  (13, '尼崎', '兵庫県'),
  (14, '鳴門', '徳島県'),
  (15, '丸亀', '香川県'),
  (16, '児島', '岡山県'),
  (17, '宮島', '広島県'),
  (18, '徳山', '山口県'),
  (19, '下関', '山口県'),
  (20, '若松', '福岡県'),
  (21, '芦屋', '福岡県'),
  (22, '福岡', '福岡県'),
  (23, '唐津', '佐賀県'),
  (24, '大村', '長崎県');
