-- UI defaults only. Never use these values to grant access or change case rules.
create table app_private.department_preferences (
  department text not null,
  audience text not null,
  settings jsonb not null,
  updated_by uuid not null,
  updated_at timestamptz not null default now(),
  primary key (department,audience)
);
revoke all on app_private.department_preferences from public,anon,authenticated;

create function app_private.desk_preferences(team text, scope text, settings jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid := app_private.staff_id();
  target text;
begin
  if team is null or not (app_private.workflows() ? team) or not app_private.can_access(team)
    then raise insufficient_privilege; end if;
  if scope is null or scope not in ('read','personal','shared') then raise exception 'Invalid scope'; end if;
  if scope = 'shared' and not exists (
    select from public."Users" where id=actor and role::text in ('manager','admin')
  ) then raise insufficient_privilege; end if;
  if scope <> 'read' then
    target := case when scope='shared' then 'shared' else actor::text end;
    if settings is null then
      delete from app_private.department_preferences where department=team and audience=target;
    else
      if not coalesce(
        jsonb_typeof(settings)='object' and
        settings - array['mode','language','hours','workflow','priority','view','filter','sort','compact','showAmount'] = '{}'::jsonb and
        settings->>'mode' in ('Specialist','Daily plan','Handover','Bottlenecks','Draft') and
        settings->>'language' in ('English','Hindi','Hinglish') and
        settings->'hours' in ('4'::jsonb,'12'::jsonb,'24'::jsonb,'48'::jsonb) and
        (app_private.workflows()->team) ? (settings->>'workflow') and
        settings->>'priority' in ('normal','high','urgent') and
        settings->>'view' in ('board','schedule','assistant','analytics') and
        settings->>'filter' in ('all','mine','open','unassigned','late','due','soon') and
        settings->>'sort' in ('deadline','priority','recent') and
        jsonb_typeof(settings->'compact')='boolean' and jsonb_typeof(settings->'showAmount')='boolean',
        false
      ) then raise exception 'Invalid settings'; end if;
      insert into app_private.department_preferences(department,audience,settings,updated_by)
        values(team,target,settings,actor)
        on conflict(department,audience) do update set
          settings=excluded.settings,updated_by=excluded.updated_by,updated_at=now();
    end if;
  end if;
  return jsonb_build_object(
    'personal',(select p.settings from app_private.department_preferences p where p.department=team and p.audience=actor::text),
    'shared',(select p.settings from app_private.department_preferences p where p.department=team and p.audience='shared')
  );
end $$;

create function public.crm_desk_preferences(team text, scope text default 'read', settings jsonb default null)
returns jsonb language sql security invoker set search_path='' as $$
  select app_private.desk_preferences(team, scope, settings)
$$;
revoke all on function app_private.desk_preferences(text,text,jsonb),public.crm_desk_preferences(text,text,jsonb) from public,anon;
grant execute on function app_private.desk_preferences(text,text,jsonb),public.crm_desk_preferences(text,text,jsonb) to authenticated;
