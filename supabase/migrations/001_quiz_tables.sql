-- Quiz platform: core tables
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)

create table if not exists quiz_items (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'mcq',
  subtype text not null,
  category text not null,
  difficulty_seed int default 50,
  prompt text not null,
  choice_1 text not null,
  choice_2 text not null,
  choice_3 text not null,
  choice_4 text not null,
  correct_index int not null,
  explanation text not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null,
  anon_id uuid null,
  question_count int not null,
  started_at timestamptz default now(),
  finished_at timestamptz null
);

create table if not exists quiz_session_items (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references quiz_sessions(id) on delete cascade,
  item_id uuid references quiz_items(id),
  selected_index int null,
  is_correct boolean null,
  answered_at timestamptz null
);

create table if not exists quiz_item_stats (
  item_id uuid primary key references quiz_items(id) on delete cascade,
  total_attempts int default 0,
  correct_attempts int default 0,
  difficulty int default 50,
  updated_at timestamptz default now()
);

-- Optional: index for session questions and stats ordering
create index if not exists idx_quiz_session_items_session_id on quiz_session_items(session_id);
create index if not exists idx_quiz_item_stats_total_attempts on quiz_item_stats(total_attempts);
