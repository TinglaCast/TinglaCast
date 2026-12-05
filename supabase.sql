-- Supabase > SQL Editor ga to'liq joylab, Run bosing

alter table books add column if not exists audio_url text;
alter table books add column if not exists pages int;

create table if not exists chapters (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references books(id) on delete cascade,
  idx int not null,
  title text not null,
  body text not null,
  unique (book_id, idx)
);
alter table chapters enable row level security;
drop policy if exists "chapters_read" on chapters;
create policy "chapters_read" on chapters for select using (true);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references books(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  name text,
  rating int not null check (rating between 1 and 5),
  body text default '',
  created_at timestamptz default now(),
  unique (book_id, user_id)
);
alter table reviews enable row level security;
drop policy if exists "reviews_read" on reviews;
drop policy if exists "reviews_insert" on reviews;
drop policy if exists "reviews_update" on reviews;
create policy "reviews_read" on reviews for select using (true);
create policy "reviews_insert" on reviews for insert with check (auth.uid() = user_id);
create policy "reviews_update" on reviews for update using (auth.uid() = user_id);

create or replace view book_stats as
  select book_id, round(avg(rating)::numeric, 1) as avg, count(*) as cnt
  from reviews group by book_id;
grant select on book_stats to anon, authenticated;
alter table books add column if not exists language text default 'uz';
