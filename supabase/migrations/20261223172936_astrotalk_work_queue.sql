-- Extend existing actions so a case, its owner and the audit entry change together.
alter table public."OperationsCase"
  add column "ownerId" uuid references public."Users"(id) on delete set null,
  add column "followUpAt" timestamptz,
  add column "resolvedAt" timestamptz,
  add column "caseNumber" bigint generated always as identity unique;
create index operations_owner_active on public."OperationsCase" ("ownerId",status);
create index operations_followup on public."OperationsCase" ("followUpAt") where status <> 'resolved';

-- Preserve existing checks on department, resolution, status and version.
alter function app_private.update_case(jsonb) rename to apply_case_transition;
revoke all on function app_private.apply_case_transition(jsonb) from authenticated;
create function app_private.update_case(payload jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare
  actor uuid := app_private.staff_id();
  previous public."OperationsCase";
  target text := payload->>'department';
  assignment text := coalesce(payload->>'assignment','keep');
  assigned uuid;
  follow_up timestamptz;
begin
  if actor is null then raise insufficient_privilege; end if;
  select * into previous from public."OperationsCase"
    where id=(payload->>'id')::uuid and app_private.can_access(department) for update;
  if not found or not app_private.can_access(target) then raise insufficient_privilege; end if;
  if assignment not in ('keep','claim','release') then raise exception 'Invalid assignment'; end if;
  if previous."ownerId" is not null and previous."ownerId" <> actor and not app_private.is_admin()
    then raise exception 'Assigned to another employee' using errcode='42501'; end if;
  if previous.department <> target and length(trim(coalesce(payload->>'resolution',''))) < 10
    then raise exception 'Add a handoff note'; end if;
  assigned := case when previous.department <> target or assignment='release' then null
    when assignment='claim' then actor else previous."ownerId" end;
  follow_up := case when payload->>'status'='resolved' then null
    when payload ? 'followUpAt' then nullif(payload->>'followUpAt','')::timestamptz
    else previous."followUpAt" end;

  perform app_private.apply_case_transition(payload);
  update public."OperationsCase" set "ownerId"=assigned, "followUpAt"=follow_up,
    "resolvedAt"=case when status='resolved' then coalesce("resolvedAt",now()) end
    where id=previous.id;
  if assigned is distinct from previous."ownerId" or follow_up is distinct from previous."followUpAt" then
    insert into public."OperationsCaseEvent"("caseId","actorId",action)
      values(previous.id,actor,format('Owner %s · Follow-up %s',
        case when assigned is null then 'unassigned' else coalesce((select name from public."Users" where id=assigned),'assigned') end,
        coalesce(to_char(follow_up at time zone 'Asia/Kolkata','DD Mon YYYY HH24:MI') || ' IST','none')));
  end if;
end;
$$;
create or replace function public.crm_update_case(payload jsonb) returns void
language sql security invoker set search_path='' as $$ select app_private.update_case(payload) $$;

-- Release active work on loss of department access.
create function app_private.release_work() returns trigger language plpgsql security definer set search_path='' as $$
begin
  with released as (
    update public."OperationsCase" set "ownerId"=null,version=version+1,"updatedAt"=now()
    where department=old.department and "ownerId"=old."userId" and status<>'resolved' returning id
  )
  insert into public."OperationsCaseEvent"("caseId","actorId",action)
    select id,coalesce(app_private.staff_id(),old."userId"),'Returned to team queue after access change' from released;
  return old;
end;
$$;
create trigger operations_release_work after delete on public."OperationsMembership"
for each row execute function app_private.release_work();

-- Only share display names for employees attached to visible cases.
create function app_private.case_people(ids uuid[]) returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_object_agg(u.id,coalesce(nullif(u.name,''),split_part(u.email,'@',1))),'{}'::jsonb)
  from public."Users" u where u.id=any(ids) and exists (
    select from public."OperationsCase" c where app_private.can_access(c.department) and
      (u.id=c."ownerId" or exists(select from public."OperationsCaseEvent" e where e."caseId"=c.id and e."actorId"=u.id))
  )
$$;
create function public.crm_case_people(ids uuid[]) returns jsonb
language sql stable security invoker set search_path='' as $$ select app_private.case_people(ids) $$;

-- Invoker rights ensure reports and the queue see identical rows under RLS.
create function public.crm_workload() returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(t),'[]'::jsonb) from (
    select department,
      count(*) filter(where status <> 'resolved') as active,
      count(*) filter(where status = 'resolved') as resolved,
      count(*) filter(where status <> 'resolved' and "dueAt" < now() at time zone 'UTC') as overdue,
      count(*) filter(where status <> 'resolved' and "ownerId" is null) as unassigned,
      count(*) filter(where status <> 'resolved' and "ownerId"=app_private.staff_id()) as mine,
      count(*) filter(where status <> 'resolved' and "followUpAt" <= now()) as followups
    from public."OperationsCase" group by department
  ) t
$$;

-- An administrator may provision ordinary staff, never elevate an existing account.
create function app_private.add_employee(payload jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare
  address text:=lower(trim(payload->>'email'));
  display_name text:=trim(payload->>'name');
  employee uuid:=gen_random_uuid();
begin
  if not app_private.is_admin() then raise insufficient_privilege; end if;
  if coalesce(length(display_name),0) not between 2 and 80
    or coalesce(length(address),0) not between 5 and 254 or address !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
    or not coalesce(app_private.workflows() ? (payload->>'department'),false)
    then raise exception 'Invalid employee'; end if;
  if exists(select from public."Users" where lower(email)=address) then raise exception 'Employee already exists'; end if;
  insert into public."Users"(id,email,name,role,"userStatus") values(employee,address,display_name,'user','ACTIVE');
  insert into public."SupabaseIdentity"("authUserId","userId")
    select id,employee from auth.users where lower(email)=address and email_confirmed_at is not null and deleted_at is null;
  perform app_private.set_membership(payload || jsonb_build_object('mode','grant','email',address));
end;
$$;
create function public.crm_add_employee(payload jsonb) returns void
language sql security invoker set search_path='' as $$ select app_private.add_employee(payload) $$;

revoke all on function app_private.release_work() from public,anon,authenticated;
revoke all on function app_private.update_case(jsonb),app_private.case_people(uuid[]),app_private.add_employee(jsonb),
  public.crm_case_people(uuid[]),public.crm_workload(),public.crm_add_employee(jsonb) from public,anon;
grant execute on function app_private.update_case(jsonb),app_private.case_people(uuid[]),app_private.add_employee(jsonb),
  public.crm_case_people(uuid[]),public.crm_workload(),public.crm_add_employee(jsonb) to authenticated;
