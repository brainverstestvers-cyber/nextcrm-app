-- Only assigned managers and administrators see commercial aggregates.
-- No customer identifiers, contact details or individual order rows leave this function.
create table public."OperationsSalesGoal" (
  department text not null, currency varchar(3) not null, days integer not null,
  amount numeric(18,2) not null check(amount>0), "changedBy" uuid not null,
  "changedAt" timestamptz not null default now(), primary key(department,currency,days)
);
alter table public."OperationsSalesGoal" enable row level security;
revoke all on public."OperationsSalesGoal" from anon, authenticated;
create index if not exists crm_order_currency_day on public."crm_Orders"(currency,"orderDate");

create function app_private.sales_report(team text, iso text, span int, goal numeric default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
  report jsonb;
begin
  if team is null or team not in ('store','product','sales','finance','leadership','data')
    or not app_private.can_access(team)
    or not exists(select from public."Users" u where u.id=app_private.staff_id() and u.role::text in ('manager','admin'))
    then raise insufficient_privilege; end if;
  if span is null or span not in (7,30,90) or iso is null or iso not in ('INR','EUR','USD','CZK')
    then raise exception 'Invalid report parameters'; end if;
  if goal is not null then
    if goal<=0 or goal>1000000000000 or goal<>round(goal,2) then raise exception 'Invalid sales goal'; end if;
    insert into public."OperationsSalesGoal"(department,currency,days,amount,"changedBy")
      values(team,iso,span,goal,app_private.staff_id())
      on conflict(department,currency,days) do update set amount=excluded.amount,
        "changedBy"=excluded."changedBy","changedAt"=now();
  end if;
  with orders as materialized (
    select id,"orderDate" as day,status,subtotal from public."crm_Orders"
    where currency=iso and "orderDate" between today-span*2+1 and today
      and status in ('PAID','CANCELLED','CONFIRMED','DELIVERED','INVOICED')
  ), daily as (
    select day, count(*) filter(where status='PAID') as paid,
      coalesce(sum(subtotal) filter(where status='PAID'),0) as sales,
      count(*) filter(where status='CANCELLED') as cancelled,
      count(*) as orders from orders group by day
  ), products as (
    select p.id,p.name,coalesce(p.sku,'') as sku,
      coalesce(sum(l."lineSubtotal") filter(where o.status='PAID' and day>today-span),0) as sales,
      coalesce(sum(l."lineSubtotal") filter(where o.status='PAID' and day<=today-span),0) as previous,
      coalesce(sum(l.quantity) filter(where o.status='PAID' and day>today-span),0) as units,
      count(distinct o.id) filter(where day>today-span and o.status='CANCELLED') as cancelled,
      case when p.currency=iso then p.unit_cost end as cost
    from orders o join public."crm_OrderLines" l on l."orderId"=o.id
      join public."crm_Products" p on p.id=l."productId"
    where o.status in ('PAID','CANCELLED')
    group by p.id
  )
  select jsonb_build_object('today',today,'daily',coalesce((select jsonb_agg(d order by day) from daily d),'[]'::jsonb),
    'products',coalesce((select jsonb_agg(p order by sales desc) from products p),'[]'::jsonb),
    'goal',(select amount from public."OperationsSalesGoal" where department=team and currency=iso and days=span))
  into report;
  return report;
end $$;
create function public.crm_sales_report(team text, iso text, span int, goal numeric default null)
returns jsonb language sql security invoker set search_path='' as $$
 select app_private.sales_report(team,iso,span,goal)
$$;
revoke all on function app_private.sales_report(text,text,int,numeric), public.crm_sales_report(text,text,int,numeric) from public,anon;
grant execute on function app_private.sales_report(text,text,int,numeric), public.crm_sales_report(text,text,int,numeric) to authenticated;
