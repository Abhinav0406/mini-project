-- run this in your Supabase SQL editor

create table users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  email text unique not null,
  password text not null,
  created_at timestamptz default now()
);

create table generation_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  prompt text not null,
  style text default 'none',
  ai_model text not null,
  input_image_url text,
  output_url text,
  status text default 'processing',  -- processing | completed | failed
  error_message text,
  created_at timestamptz default now()
);

-- index for faster user queries
create index on generation_jobs(user_id);
