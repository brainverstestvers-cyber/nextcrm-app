-- Keep configured defaults and restore supported product and price-list currencies.
insert into public."Currency" (code,name,symbol,"isEnabled","isDefault","updatedAt")
values ('INR','Indian rupee','₹',true,not exists (select 1 from public."Currency" where "isDefault"),now()),
       ('EUR','Euro','€',true,false,now()),
       ('USD','US Dollar','$',true,false,now()),
       ('CZK','Czech Koruna','Kč',true,false,now())
on conflict (code) do nothing;
