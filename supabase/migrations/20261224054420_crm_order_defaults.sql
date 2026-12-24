-- Seed the order number generator only on installations without one.
insert into public."NumberSeries" ("id","scope","name","template","resetPolicy","counter","isDefault","active","updatedAt")
select gen_random_uuid(),'order','Orders','ORD-{YYYY}-{####}','YEARLY',0,true,true,now()
where not exists(select 1 from public."NumberSeries" where scope='order');

update public."crm_Opportunities_Sales_Stages" s set stage_kind=k.kind
from (values ('New Inquiry','pre_sale'),('Birth Details Verified','qualified'),('Paid / Scheduled','purchase_order'),
 ('Consultation Done','delivery'),('Repeat Client','care')) as k(stage,kind)
where s.name=k.stage and s.stage_kind is null;
