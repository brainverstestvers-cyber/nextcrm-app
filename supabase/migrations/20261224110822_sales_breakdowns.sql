-- Optional order dimensions. No guesses from names or unstructured addresses.
create table public."OperationsOrderDimensions" (
  "orderId" uuid primary key references public."crm_Orders"(id) on delete cascade,
  area varchar(80), city varchar(80), gender text check(gender in ('Woman','Man','Non-binary','Other','Prefer not to say')),
  "updatedBy" uuid not null, "updatedAt" timestamptz not null default now()
);
alter table public."OperationsOrderDimensions" enable row level security;
revoke all on public."OperationsOrderDimensions" from anon,authenticated;

create function app_private.import_order_dimensions(records jsonb) returns integer
language plpgsql security definer set search_path='' as $$
declare
  r jsonb; oid uuid; g text; ids uuid[] := '{}';
begin
  if not app_private.is_admin() then raise insufficient_privilege; end if;
  if jsonb_typeof(records) is distinct from 'array' or jsonb_array_length(records) not between 1 and 500 then raise exception 'Invalid batch'; end if;
  for r in select jsonb_array_elements(records) loop
    select id into oid from public."crm_Orders" where number=trim(r->>'order_number');
    if oid is null or oid=any(ids) then raise exception 'Unknown or duplicate order'; end if;
    ids:=array_append(ids,oid);
    g:=nullif(trim(r->>'gender'),'');
    if g is not null and (r->>'self_reported') is distinct from 'yes' then raise exception 'Self-report required'; end if;
    insert into public."OperationsOrderDimensions"("orderId",area,city,gender,"updatedBy")
      values(oid,nullif(trim(r->>'area'),''),nullif(trim(r->>'city'),''),g,app_private.staff_id())
      on conflict("orderId") do update set area=excluded.area,city=excluded.city,gender=excluded.gender,
        "updatedBy"=excluded."updatedBy","updatedAt"=now();
  end loop;
  return cardinality(ids);
end $$;

create function app_private.sales_breakdown(payload jsonb) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare
  team text:=payload->>'team'; iso text:=payload->>'iso'; dimension text:=payload->>'dimension';
  first_day date:=(payload->>'from')::date; last_day date:=(payload->>'to')::date;
  filters jsonb:=payload->'filters'; result jsonb;
begin
  if team is null or team not in ('store','product','sales','finance','leadership','data')
    or not app_private.can_access(team)
    or not exists(select from public."Users" where id=app_private.staff_id() and role::text in ('manager','admin'))
    then raise insufficient_privilege; end if;
  if dimension is null or dimension not in ('week','month','year','product','area','city','gender')
    or iso is null or iso not in ('INR','EUR','USD','CZK') or first_day is null or last_day is null
    or last_day-first_day not between 0 and 1826 or jsonb_typeof(filters) is distinct from 'object'
    then raise exception 'Invalid report'; end if;
  with facts as (
    select o.id,o."accountId",o."orderDate" as day,o.status,l.quantity,l."lineSubtotal",
      coalesce(nullif(trim(d.area),''),nullif(trim(o.shipping_postal_code),''),nullif(trim(o.shipping_state),''),'Unknown') as area,
      coalesce(nullif(trim(d.city),''),nullif(trim(o.shipping_city),''),'Unknown') as city,
      coalesce(d.gender,'Unknown') as gender,p.id::text as product,
      p.name || coalesce(' · ' || nullif(p.sku,''),'') as label
    from public."crm_Orders" o
    join public."crm_OrderLines" l on l."orderId"=o.id
    join public."crm_Products" p on p.id=l."productId"
    left join public."OperationsOrderDimensions" d on d."orderId"=o.id
    where o."orderDate" between first_day and last_day and o.currency=iso and o.status in ('PAID','CANCELLED')
  ), grouped as (
    select case dimension when 'week' then to_char(day,'IYYY-"W"IW') when 'month' then to_char(day,'YYYY-MM')
      when 'year' then to_char(day,'YYYY') when 'product' then product
      when 'area' then lower(area) when 'city' then lower(city) else gender end as key,
      min(case dimension when 'product' then label when 'city' then city when 'area' then area end) as caption,
      count(distinct id) filter(where status='PAID') as paid,
      count(distinct id) filter(where status='CANCELLED') as cancelled,
      coalesce(sum(quantity) filter(where status='PAID'),0) as units,
      coalesce(sum("lineSubtotal") filter(where status='PAID'),0) as sales
    from facts
    where (filters->>'city' is null or lower(city)=filters->>'city')
      and (filters->>'area' is null or lower(area)=filters->>'area')
      and (filters->>'product' is null or product=filters->>'product')
      and (filters->>'gender' is null or gender=filters->>'gender')
    group by 1
    having (dimension<>'gender' and filters->>'gender' is null) or count(distinct "accountId")>=5
  )
  select coalesce(jsonb_agg(g order by key),'[]'::jsonb) into result from grouped g;
  return result;
end $$;
create function public.crm_sales_breakdown(payload jsonb) returns jsonb language sql stable security invoker set search_path=''
 as $$ select app_private.sales_breakdown(payload) $$;
create function public.crm_import_order_dimensions(records jsonb) returns integer language sql security invoker set search_path=''
 as $$ select app_private.import_order_dimensions(records) $$;
revoke all on function app_private.sales_breakdown(jsonb),app_private.import_order_dimensions(jsonb),public.crm_sales_breakdown(jsonb),public.crm_import_order_dimensions(jsonb) from public,anon;
grant execute on function app_private.sales_breakdown(jsonb),app_private.import_order_dimensions(jsonb),public.crm_sales_breakdown(jsonb),public.crm_import_order_dimensions(jsonb) to authenticated;
