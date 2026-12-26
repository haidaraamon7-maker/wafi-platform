-- WAFI database setup. Uses separate wafi_* tables to avoid modifying your existing restaurants table.
create extension if not exists pgcrypto;
create table if not exists public.wafi_restaurants (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null unique references auth.users(id) on delete cascade,
 name text not null,
 owner_name text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.wafi_customers (
 id uuid primary key default gen_random_uuid(),
 restaurant_id uuid not null references public.wafi_restaurants(id) on delete cascade,
 name text not null,
 phone text not null,
 points integer not null default 0 check(points >= 0),
 created_at timestamptz not null default now(),
 unique(restaurant_id, phone)
);
alter table public.wafi_restaurants enable row level security;
alter table public.wafi_customers enable row level security;
create policy "owner reads own restaurant" on public.wafi_restaurants for select to authenticated using(owner_id = auth.uid());
create policy "owner creates own restaurant" on public.wafi_restaurants for insert to authenticated with check(owner_id = auth.uid());
create policy "owner updates own restaurant" on public.wafi_restaurants for update to authenticated using(owner_id = auth.uid()) with check(owner_id = auth.uid());
create policy "owner manages own customers" on public.wafi_customers for all to authenticated
using (exists(select 1 from public.wafi_restaurants r where r.id=restaurant_id and r.owner_id=auth.uid()))
with check (exists(select 1 from public.wafi_restaurants r where r.id=restaurant_id and r.owner_id=auth.uid()));
-- For existing installations, inspect policies before re-running if you changed policy names.


-- Automatically create a restaurant row at signup, including when email confirmation is enabled.
create or replace function public.wafi_create_restaurant_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.wafi_restaurants(owner_id, name, owner_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'restaurant_name',''), 'مطعمي'),
    coalesce(nullif(new.raw_user_meta_data->>'owner_name',''), 'المالك')
  )
  on conflict (owner_id) do nothing;
  return new;
end;
$$;

drop trigger if exists wafi_on_auth_user_created on auth.users;
create trigger wafi_on_auth_user_created
after insert on auth.users
for each row execute procedure public.wafi_create_restaurant_for_new_user();
