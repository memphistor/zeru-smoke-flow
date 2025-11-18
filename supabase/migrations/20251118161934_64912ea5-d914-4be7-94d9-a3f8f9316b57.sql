-- Create profiles table for user data
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Create course modules table
create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  module_number integer not null,
  title text not null,
  description text,
  created_at timestamp with time zone default now() not null,
  unique(module_number)
);

-- Enable RLS on course_modules (public read)
alter table public.course_modules enable row level security;

create policy "Anyone can view modules"
  on public.course_modules for select
  using (true);

-- Create user progress table
create table public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  module_id uuid references public.course_modules(id) on delete cascade not null,
  completed boolean default false not null,
  completed_at timestamp with time zone,
  notes text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  unique(user_id, module_id)
);

-- Enable RLS on user_progress
alter table public.user_progress enable row level security;

create policy "Users can view own progress"
  on public.user_progress for select
  using (auth.uid() = user_id);

create policy "Users can insert own progress"
  on public.user_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update own progress"
  on public.user_progress for update
  using (auth.uid() = user_id);

-- Create trigger for profile creation
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create trigger for updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

create trigger set_updated_at_progress
  before update on public.user_progress
  for each row execute procedure public.handle_updated_at();

-- Insert default course modules
insert into public.course_modules (module_number, title, description) values
  (1, 'De-konstrukcja nałogu', 'Understand the enemy'),
  (2, 'Fundamenty Kaizen', 'Your first small step'),
  (3, 'Odkrywanie Ikigai', 'Why you''re quitting'),
  (4, 'Inżynieria Nawyków', 'How to design quitting'),
  (5, 'Radzenie sobie z głodem', 'Mental tools'),
  (6, 'Życie po "ZeroDymu"', 'Maintaining change');