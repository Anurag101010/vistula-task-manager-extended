-- Run in Supabase: SQL Editor -> New query -> paste -> Run
create table categories (
  id   bigint generated always as identity primary key,
  name text not null
);

create table tasks (
  id          bigint generated always as identity primary key,
  title       text not null,
  description text,
  completed   boolean default false,
  category_id bigint references categories(id) on delete set null  -- foreign key: many tasks -> one category
);

insert into categories (name) values ('University'), ('Work'), ('Personal');
insert into tasks (title, description, category_id) values
  ('Finish Java CRUD', 'Push the final version', 1),
  ('Prepare work schedule', null, 2),
  ('Buy groceries', 'Milk, bread', 3);

-- Row Level Security (demo database, anon key)
alter table categories enable row level security;
alter table tasks      enable row level security;

create policy "categories read"   on categories for select to anon using (true);
create policy "categories insert" on categories for insert to anon with check (true);

create policy "tasks read"   on tasks for select to anon using (true);
create policy "tasks insert" on tasks for insert to anon with check (true);
create policy "tasks update" on tasks for update to anon using (true) with check (true);
create policy "tasks delete" on tasks for delete to anon using (true);

-- Table privileges for the anon role (needed on newer Supabase projects; RLS policies still apply)
grant usage on schema public to anon;
grant select, insert on categories to anon;
grant select, insert, update, delete on tasks to anon;
