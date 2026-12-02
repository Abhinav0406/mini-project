-- run if you already created the original tables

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

alter table generation_jobs add column if not exists project_id uuid references projects(id) on delete set null;
alter table generation_jobs add column if not exists generation_mode text default 'universal-prompt';
alter table generation_jobs add column if not exists reference_image_url text;

create index if not exists projects_user_id_idx on projects(user_id);
create index if not exists brand_assets_user_id_idx on brand_assets(user_id);
