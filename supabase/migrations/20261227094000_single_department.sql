-- Leave existing grants intact for administrator review. Ambiguous accounts
-- cannot read or change department data until one membership remains.
create or replace function app_private.can_access(dept text) returns boolean
language sql stable security definer set search_path='' as $$
  select app_private.is_admin() or (
    select count(*)=1 and count(*) filter (where m.department=dept)=1
    from public."OperationsMembership" m where m."userId"=app_private.staff_id()
  )
$$;

-- Serialize assignment changes per employee, including legacy membership RPCs.
-- Transfers through department_admin revoke the old membership before granting.
create function app_private.single_department() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  perform 1 from public."Users" where id=new."userId" for update;
  if not (app_private.workflows() ? new.department) or exists (
    select from public."OperationsMembership"
    where "userId"=new."userId" and department<>new.department
  ) then
    raise exception 'Choose a single department' using errcode='23514';
  end if;
  return new;
end $$;
revoke all on function app_private.single_department() from public,anon,authenticated;
create trigger operations_single_department before insert or update of "userId",department
  on public."OperationsMembership" for each row execute function app_private.single_department();

-- Global order aggregates belong to Sales. Preserve the existing admin role
-- and the existing checks for manager role, currency, dates and input fields.
alter function app_private.sales_report(text,text,integer,numeric) rename to order_totals_internal;
alter function app_private.sales_breakdown(jsonb) rename to order_groups_internal;
revoke all on function app_private.order_totals_internal(text,text,integer,numeric),
  app_private.order_groups_internal(jsonb) from public,anon,authenticated;

create function app_private.sales_report(team text, iso text, span integer, goal numeric default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if team is distinct from 'sales' and not app_private.is_admin() then raise insufficient_privilege; end if;
  return app_private.order_totals_internal(team,iso,span,goal);
end $$;
create function app_private.sales_breakdown(payload jsonb)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if payload->>'team' is distinct from 'sales' and not app_private.is_admin() then raise insufficient_privilege; end if;
  return app_private.order_groups_internal(payload);
end $$;
revoke all on function app_private.sales_report(text,text,integer,numeric),app_private.sales_breakdown(jsonb) from public,anon;
grant execute on function app_private.sales_report(text,text,integer,numeric),app_private.sales_breakdown(jsonb) to authenticated;
