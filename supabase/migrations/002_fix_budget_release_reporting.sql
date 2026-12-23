-- CivicCore financial reporting fix
-- Run this once in Supabase SQL Editor.
-- Purpose:
-- 1) Backfill project fiscal_year when there is exactly one budget fiscal year.
-- 2) Require a project fiscal year before releasing instalments.
-- 3) Rebuild budget_summary so annual allowance, committed and released values stay aligned.

begin;

do $$
declare
  v_year_count integer;
  v_only_year text;
begin
  select count(distinct fiscal_year), min(fiscal_year)
  into v_year_count, v_only_year
  from public.budget_entries;

  if v_year_count = 1 then
    update public.projects
    set fiscal_year = v_only_year
    where fiscal_year is null or btrim(fiscal_year) = '';
  end if;
end $$;

create or replace function public.release_project_instalment(
  p_project_id uuid,
  p_instalment_number smallint,
  p_amount numeric,
  p_release_date date default current_date,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_status public.project_status;
  v_fiscal_year text;
begin
  if not public.is_admin() then
    raise exception 'Not authorized';
  end if;

  if p_instalment_number not in (1,2) then
    raise exception 'Instalment number must be 1 or 2';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'Release amount must be greater than zero';
  end if;

  select status, fiscal_year
  into v_status, v_fiscal_year
  from public.projects
  where id = p_project_id;

  if not found then
    raise exception 'Project not found';
  end if;

  if v_status <> 'ONGOING' then
    raise exception 'Instalments can only be released for ongoing projects';
  end if;

  if v_fiscal_year is null or btrim(v_fiscal_year) = '' then
    raise exception 'Project fiscal year is required before releasing an instalment';
  end if;

  if not exists (
    select 1
    from public.budget_entries
    where fiscal_year = v_fiscal_year
  ) then
    raise exception 'No annual budget exists for project fiscal year %', v_fiscal_year;
  end if;

  if p_instalment_number = 2 and not exists (
    select 1
    from public.project_instalments
    where project_id = p_project_id
      and instalment_number = 1
  ) then
    raise exception 'First instalment must be released before second instalment';
  end if;

  insert into public.project_instalments (
    project_id,
    instalment_number,
    amount,
    release_date,
    released_by,
    notes
  )
  values (
    p_project_id,
    p_instalment_number,
    p_amount,
    p_release_date,
    auth.uid(),
    p_notes
  )
  returning id into v_id;

  insert into public.activity_logs (
    entity_type,
    entity_id,
    action,
    description,
    user_id,
    metadata
  )
  values (
    'PROJECT',
    p_project_id,
    'INSTALMENT_RELEASED',
    'Project instalment released',
    auth.uid(),
    jsonb_build_object(
      'instalment_id', v_id,
      'instalment_number', p_instalment_number,
      'amount', p_amount,
      'release_date', p_release_date,
      'fiscal_year', v_fiscal_year
    )
  );

  return v_id;
end;
$$;

grant execute on function public.release_project_instalment(uuid,smallint,numeric,date,text)
to authenticated;

create or replace view public.budget_summary
with (security_invoker = true)
as
with fiscal_years as (
  select distinct fiscal_year
  from public.budget_entries
),
b as (
  select fiscal_year,
         sum(amount)::numeric(18,2) as total_budget
  from public.budget_entries
  group by fiscal_year
),
p as (
  select fiscal_year,
         sum(approved_amount)
           filter (where status <> 'CANCELLED')::numeric(18,2) as committed
  from public.projects
  where fiscal_year is not null
    and btrim(fiscal_year) <> ''
  group by fiscal_year
),
r as (
  select pr.fiscal_year,
         sum(pi.amount)::numeric(18,2) as released
  from public.project_instalments pi
  join public.projects pr on pr.id = pi.project_id
  where pr.fiscal_year is not null
    and btrim(pr.fiscal_year) <> ''
  group by pr.fiscal_year
)
select
  fy.fiscal_year,
  coalesce(b.total_budget, 0)::numeric(18,2) as total_budget,
  coalesce(p.committed, 0)::numeric(18,2) as committed,
  coalesce(r.released, 0)::numeric(18,2) as released,
  (coalesce(p.committed, 0) - coalesce(r.released, 0))::numeric(18,2)
    as committed_unreleased,
  (coalesce(b.total_budget, 0) - coalesce(p.committed, 0))::numeric(18,2)
    as available
from fiscal_years fy
left join b on b.fiscal_year = fy.fiscal_year
left join p on p.fiscal_year = fy.fiscal_year
left join r on r.fiscal_year = fy.fiscal_year;

grant select on public.budget_summary to authenticated;

commit;

-- Verification queries:
-- select id, project_number, fiscal_year, approved_amount from public.projects order by created_at desc;
-- select * from public.project_instalments order by created_at desc;
-- select * from public.budget_summary order by fiscal_year desc;
