-- Executed in each pharmacy's own project. All browser access is denied.
-- The application server validates owner identity and subscription before every operation.
create table if not exists public.medremind_tenant (
 id text primary key, revision bigint not null default 0, ciphertext text not null
);
alter table public.medremind_tenant enable row level security;
revoke all on public.medremind_tenant from public, anon, authenticated;
grant select, insert, update, delete on public.medremind_tenant to service_role;
create table if not exists public.medremind_schema_versions (version integer primary key, applied_at timestamptz default now());
alter table public.medremind_schema_versions enable row level security;
revoke all on public.medremind_schema_versions from public, anon, authenticated;
grant select on public.medremind_schema_versions to service_role;
insert into public.medremind_schema_versions(version) values(1) on conflict do nothing;
notify pgrst, 'reload schema';
