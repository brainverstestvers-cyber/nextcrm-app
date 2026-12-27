-- Only active internal administrators can list or change team assignments.
create function app_private.department_admin(payload jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
  address text;
  desired text[];
  previous text[];
  expected text[];
  dept text;
begin
  if not app_private.is_admin() then raise insufficient_privilege; end if;
  if payload->>'op' in ('save','create') then
    if jsonb_typeof(payload->'departments') is distinct from 'array' then raise exception 'Invalid selection'; end if;
    desired := array(select distinct jsonb_array_elements_text(payload->'departments') order by 1);
    foreach dept in array desired loop
      if not coalesce(app_private.workflows() ? dept,false) then raise exception 'Unknown department'; end if;
    end loop;
    if payload->>'op' = 'create' then
      if cardinality(desired)=0 then raise exception 'Choose a department'; end if;
      perform app_private.add_employee(jsonb_build_object('name',payload->>'name','email',payload->>'email','department',desired[1]));
      select id into target from public."Users" where lower(email)=lower(trim(payload->>'email'));
      expected := array[desired[1]];
    else
      target := (payload->>'id')::uuid;
      if jsonb_typeof(payload->'expected') is distinct from 'array' then raise exception 'Missing previous access'; end if;
      expected := array(select distinct jsonb_array_elements_text(payload->'expected') order by 1);
    end if;
    select u.email into address from public."Users" u where u.id=target and u.role::text in ('user','manager')
      and u."userStatus"='ACTIVE' and not u.banned for update;
    if address is null or (select count(*) from public."Users" where lower(email)=lower(address))<>1 then
      raise insufficient_privilege;
    end if;
    previous := array(select department from public."OperationsMembership" where "userId"=target order by department);
    if expected is distinct from previous then raise exception 'Membership changed' using errcode='40001'; end if;
    foreach dept in array previous loop
      if not dept=any(desired) then
        perform app_private.set_membership(jsonb_build_object('email',address,'mode','revoke','department',dept));
      end if;
    end loop;
    foreach dept in array desired loop
      if not dept=any(previous) then
        perform app_private.set_membership(jsonb_build_object('email',address,'mode','grant','department',dept));
      end if;
    end loop;
  elsif payload->>'op' is distinct from 'list' then
    raise exception 'Unknown action';
  end if;
  return jsonb_build_object('employees',coalesce((
    select jsonb_agg(jsonb_build_object('id',u.id,'email',u.email,'name',coalesce(u.name,u.email),
      'active',exists(select from public."SupabaseIdentity" i where i."userId"=u.id),
      'departments',array(select m.department from public."OperationsMembership" m where m."userId"=u.id order by m.department))
      order by u.email)
    from public."Users" u where u.role::text in ('user','manager') and u."userStatus"='ACTIVE' and not u.banned
  ),'[]'::jsonb),'events',coalesce((
    select jsonb_agg(e order by e.at desc) from (
      select a.email as actor, u.email, ev.department, ev.action, ev."createdAt" as at
      from public."OperationsAccessEvent" ev join public."Users" u on u.id=ev."userId"
      join public."Users" a on a.id=ev."actorId" order by ev."createdAt" desc limit 25
    ) e
  ),'[]'::jsonb));
end $$;
create function public.crm_department_admin(payload jsonb) returns jsonb
language sql security invoker set search_path='' as $$ select app_private.department_admin(payload) $$;
revoke all on function app_private.department_admin(jsonb), public.crm_department_admin(jsonb) from public, anon;
grant execute on function app_private.department_admin(jsonb), public.crm_department_admin(jsonb) to authenticated;
