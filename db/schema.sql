-- run this in your Supabase SQL editor

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  email text unique not null,
  password text not null,
  created_at timestamptz default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  description text default '',
  created_at timestamptz default now()
);

create table if not exists brand_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  asset_type text default 'logo',
  url text not null,
  created_at timestamptz default now()
);

create table if not exists generation_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  prompt text not null,
  style text default 'none',
  generation_mode text default 'universal-prompt',
  ai_model text not null,
  input_image_url text,
  reference_image_url text,
  output_url text,
  status text default 'processing',  -- processing | completed | failed
  error_message text,
  created_at timestamptz default now()
);

create index if not exists generation_jobs_user_id_idx on generation_jobs(user_id);
create index if not exists projects_user_id_idx on projects(user_id);
create index if not exists brand_assets_user_id_idx on brand_assets(user_id);

-- If tables already exist, run these alters once:
-- alter table generation_jobs add column if not exists project_id uuid references projects(id) on delete set null;
-- alter table generation_jobs add column if not exists generation_mode text default 'universal-prompt';
-- alter table generation_jobs add column if not exists reference_image_url text;
