alter table public."OperationsCase" add column details jsonb;
create index operations_team_work on public."OperationsCase"(department,"updatedAt" desc) where details is not null;

-- A handoff must not move private department records (e.g. interview notes)
-- through the general case-transfer RPC.
create function app_private.guard_team_work() returns trigger language plpgsql set search_path='' as $$
begin
 if old.details is not null and (new.department<>old.department or
   (new.status='resolved') is distinct from ((new.details->>'stage')::int>=3))
 then raise exception 'Use the department workflow'; end if;
 return new;
end $$;
create trigger guard_team_work before update on public."OperationsCase"
 for each row execute function app_private.guard_team_work();

create function app_private.save_work(payload jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=app_private.staff_id();
 dept text:=payload->>'department';
 d jsonb:=payload->'details';
 step int:=(d->>'stage')::int;
 ref uuid:=(payload->>'id')::uuid;
 c public."OperationsCase";
 assignment text:=payload->>'assignment';
 note text:=trim(payload->>'description');
 next_time timestamptz:=nullif(payload->>'followUpAt','')::timestamptz;
begin
 if actor is null or not coalesce(app_private.can_access(dept),false) then raise insufficient_privilege; end if;
 if not coalesce((app_private.workflows()->dept) ? (payload->>'workflow'),false)
  or length(coalesce(note,'')) not between 10 and 2000
  or length(trim(coalesce(payload->>'title',''))) not between 5 and 160
  or length(trim(coalesce(payload->>'externalRef',''))) not between 2 and 120
  or coalesce(payload->>'priority','') not in ('normal','high','urgent')
  or coalesce(assignment,'') not in ('keep','release','claim')
  or step is null or step not between 0 and 4 or length(d::text)>3000
  or jsonb_typeof(d->'checks') is distinct from 'array' or jsonb_array_length(d->'checks')<>3
  or exists(select 1 from jsonb_array_elements(d->'checks') b where jsonb_typeof(b)<>'boolean')
  or (step=3 and d->'checks'<>'[true,true,true]'::jsonb)
  or jsonb_typeof(d->'amount') is distinct from 'number'
  or (d->>'amount')::numeric not between 0 and (case when dept in ('quality','leadership') then 100 else 10000000000 end)
  or length(trim(coalesce(d->>'category',''))) not between 1 and 120
  or (dept='people' and step=1 and (next_time is null or length(trim(coalesce(d->>'contact','')))=0))
 then raise exception 'Invalid work fields'; end if;
 if ref is null then
  ref:=app_private.create_case(payload);
  select * into c from public."OperationsCase" where id=ref;
 else
  select * into c from public."OperationsCase" where id=ref and department=dept and details is not null for update;
  if not found or c.version is distinct from (payload->>'version')::int or
    (c."ownerId" is not null and c."ownerId"<>actor and not app_private.is_admin()) then raise insufficient_privilege; end if;
 end if;
 update public."OperationsCase" set details=d,title=trim(payload->>'title'),description=note,
   "externalRef"=trim(payload->>'externalRef'),workflow=payload->>'workflow', priority=payload->>'priority',
   "dueAt"=c."createdAt"+case payload->>'priority' when 'urgent' then interval '4 hours' when 'high' then interval '24 hours' else interval '72 hours' end,
   "ownerId"=case assignment when 'claim' then actor when 'keep' then c."ownerId" end,
   status=case when step>=3 then 'resolved' when step=0 then 'open' else 'in_progress' end,
   "followUpAt"=case when step<3 then next_time end,
   "resolvedAt"=case when step>=3 then coalesce(c."resolvedAt",now()) end,
   resolution=case when step>=3 then note end,version=c.version+1,"updatedBy"=actor,"updatedAt"=now()
 where id=ref;
 insert into public."OperationsCaseEvent"("caseId","actorId",action)
 values(ref,actor,format('Stage %s · %s · %s',step,assignment,note));
 return ref;
end $$;
create function public.crm_save_work(payload jsonb) returns uuid language sql security invoker set search_path=''
 as $$ select app_private.save_work(payload) $$;
revoke all on function app_private.save_work(jsonb),public.crm_save_work(jsonb),app_private.guard_team_work() from public,anon,authenticated;
grant execute on function app_private.save_work(jsonb),public.crm_save_work(jsonb) to authenticated;
