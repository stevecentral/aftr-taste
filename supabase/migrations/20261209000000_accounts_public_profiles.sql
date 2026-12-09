create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null,
  constraint profiles_handle_format check (
    handle = lower(handle) and handle ~ '^[a-z0-9_]{3,20}$'
  )
);

create unique index profiles_handle_lower_unique
  on public.profiles (lower(handle));

create table public.ratings (
  user_id uuid not null references auth.users (id) on delete cascade,
  film_id uuid not null check (
    film_id in (
      '1f7e9be7-1b9d-4c79-9bd9-d58c1b5b4a10',
      '2f0ef0ad-0982-4c1d-9bc5-8eac1105cd91',
      '36b7f456-52d3-4f60-b88a-0a6e011f9892',
      '4a9f216b-6e5f-45a6-8613-a56e0f6c7569',
      '5fb42aa6-19ad-4a2d-b9ab-f9cc21a547d1'
    )
  ),
  rating smallint not null check (rating between 1 and 10),
  primary key (user_id, film_id)
);

alter table public.profiles enable row level security;
alter table public.ratings enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can claim their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can read their own ratings"
  on public.ratings for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own ratings"
  on public.ratings for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own ratings"
  on public.ratings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own ratings"
  on public.ratings for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.profiles from anon, authenticated;
revoke all on public.ratings from anon, authenticated;
grant select (id, handle) on public.profiles to authenticated;
grant insert (id, handle) on public.profiles to authenticated;
grant select (user_id, film_id, rating) on public.ratings to authenticated;
grant insert (user_id, film_id, rating) on public.ratings to authenticated;
grant update (user_id, film_id, rating) on public.ratings to authenticated;
grant delete on public.ratings to authenticated;

create view public.public_profiles
with (security_barrier = true)
as
select handle
from public.profiles;

create view public.public_profile_ratings
with (security_barrier = true)
as
select profiles.handle, ratings.film_id, ratings.rating
from public.profiles
join public.ratings on ratings.user_id = profiles.id;

grant select on public.public_profiles to anon, authenticated;
grant select on public.public_profile_ratings to anon, authenticated;
revoke insert, update, delete on public.public_profiles from anon, authenticated;
revoke insert, update, delete on public.public_profile_ratings from anon, authenticated;
