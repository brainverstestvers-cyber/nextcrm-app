-- Live authorization/atomicity smoke test. All fixtures roll back.
BEGIN;
INSERT INTO auth.users(id,email) VALUES
 ('a0000000-0000-4000-8000-000000000001','admin@crm-test.invalid'),
 ('a0000000-0000-4000-8000-000000000002','support@crm-test.invalid'),
 ('a0000000-0000-4000-8000-000000000003','inactive@crm-test.invalid');
INSERT INTO public."Users"(id,email,role,"userStatus") VALUES
 ('b0000000-0000-4000-8000-000000000001','admin@crm-test.invalid','admin','ACTIVE'),
 ('b0000000-0000-4000-8000-000000000002','support@crm-test.invalid','user','ACTIVE'),
 ('b0000000-0000-4000-8000-000000000003','inactive@crm-test.invalid','user','INACTIVE');
INSERT INTO public."SupabaseIdentity"("authUserId","userId") VALUES
 ('a0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000001'),
 ('a0000000-0000-4000-8000-000000000002','b0000000-0000-4000-8000-000000000002'),
 ('a0000000-0000-4000-8000-000000000003','b0000000-0000-4000-8000-000000000003');
INSERT INTO public."OperationsMembership"("userId",department) VALUES('b0000000-0000-4000-8000-000000000002','support');


do $$
declare
  account uuid:=gen_random_uuid(); product uuid:=gen_random_uuid(); sale uuid; i integer;
  today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  insert into public."crm_Accounts"(id,name,"__v") values(account,'Test store',0);
  insert into public."crm_Products"(id,name,sku,type,unit_price,unit_cost,currency,"updatedAt") values(product,'Sample','TEST','PRODUCT',100,60,'CZK',now());
  for i in 1..3 loop
    sale:=gen_random_uuid();
    insert into public."crm_Orders"(id,number,"seriesId",status,"accountId",currency,subtotal,"orderDate","updatedAt")
      select sale,sale::text,id,(case when i=3 then 'CANCELLED' else 'PAID' end)::public."crm_Order_Status",account,'CZK',i*100,
        today-(case when i=1 then 7 else 0 end),now()
      from public."NumberSeries" where scope='order' limit 1;
    insert into public."crm_OrderLines"(id,"orderId",position,"productId","productName",quantity,"listPrice","unitPrice","vatRate","lineSubtotal","lineVat","lineTotal")
      values(gen_random_uuid(),sale,1,product,'Sample',i,100,100,10,i*100,i*10,i*110);
  end loop;
end $$;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $$ declare report jsonb; begin
  report:=public.crm_sales_report('store','CZK',7,500);
  if not report @> '{"goal":500,"products":[{"sku":"TEST","units":2,"sales":200,"previous":100,"cancelled":1,"cost":60}]}' then raise exception 'Incorrect product totals'; end if;
  if (public.crm_sales_report('store','CZK',7)->>'goal')::numeric<>500 then raise exception 'Goal missing'; end if;
end $$;
select set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
do $$ begin
 begin perform public.crm_sales_report('store','CZK',7,1);raise exception 'Unauthorized sales report';exception when insufficient_privilege then null;end;
end $$;
rollback;
