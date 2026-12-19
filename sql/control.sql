-- Run in the SaaS owner's Supabase project only. Never stores patient records.
create table if not exists public.medremind_control (
 id text primary key, revision bigint not null default 0, ciphertext text not null
);
alter table public.medremind_control enable row level security;
revoke all on public.medremind_control from public, anon, authenticated;
grant select, insert, update, delete on public.medremind_control to service_role;
