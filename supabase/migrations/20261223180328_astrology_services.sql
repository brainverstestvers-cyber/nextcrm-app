-- Staff actions check verified identity. No direct public API access to birth data or payouts.
create table public."AstrologyProfile" (
 id uuid primary key default gen_random_uuid(), "contactId" uuid not null references public."crm_Contacts"(id),
 name text not null, relationship text not null, "isPrimary" boolean not null default false,
 dob date not null, tob time, accuracy text not null, place text not null,
 latitude numeric check(latitude between -90 and 90), longitude numeric check(longitude between -180 and 180),
 timezone text not null default 'Asia/Kolkata', lagna text, rashi text, nakshatra text, dasha text, doshas text,
 "nextDashaChangeDate" date, "kundaliDocumentId" uuid references public."Documents"(id),
 "createdAt" timestamptz not null default now()
);
create unique index primary_chart on public."AstrologyProfile"("contactId") where "isPrimary";
create index client_charts on public."AstrologyProfile"("contactId");
create table public."AstrologerProfile" (
 id uuid primary key default gen_random_uuid(), "userId" uuid unique references public."Users"(id),
 name text not null, specialty text not null, languages text not null,
 shift text not null check(shift in ('Online','Busy','Offline')),
 commission numeric(5,2) not null check(commission between 0 and 100)
);
create table public."ConsultationSession" (
 id uuid primary key default gen_random_uuid(), "profileId" uuid not null references public."AstrologyProfile"(id),
 "astrologerId" uuid not null references public."AstrologerProfile"(id), "startsAt" timestamptz not null,
 category text not null, source text not null, mode text not null, status text not null check(status in ('Scheduled','In progress','Completed','Cancelled')),
 fee numeric(12,2) not null check(fee>=0), commission numeric(5,2) not null check(commission between 0 and 100),
 payout numeric(12,2) generated always as (case when status='Completed' then round(fee*commission/100,2) else 0 end) stored,
 summary text, recommendations text, "followUpDate" date, "invoiceId" uuid unique references public."Invoices"(id),
 "createdBy" uuid not null references public."Users"(id)
);
create unique index consultation_slot on public."ConsultationSession"("astrologerId","startsAt") where status <> 'Cancelled';
create index chart_sessions on public."ConsultationSession"("profileId");
create table public."RemedyOrder" (
 id uuid primary key default gen_random_uuid(), "sessionId" uuid not null references public."ConsultationSession"(id),
 title text not null, status text not null check(status in ('Sankalp pending','In progress','Dispatched','Completed')),
 sankalp text, pandit text, tracking text, "proofDocumentId" uuid references public."Documents"(id),
 fee numeric(12,2) not null check(fee>=0), cost numeric(12,2) not null check(cost>=0),
 "invoiceId" uuid unique references public."Invoices"(id), "createdAt" timestamptz not null default now()
);
create index remedies_session on public."RemedyOrder"("sessionId");
create table public."DailyAnalyticsSnapshot" (day date primary key, metrics jsonb not null);
create view public.vw_astrologer_unit_economics with (security_invoker=true) as
 select "astrologerId",count(*) sessions,sum(fee) revenue,sum(payout) payouts,sum(fee-payout) margin
 from public."ConsultationSession" where status='Completed' group by 1;
create view public.vw_problem_category_performance with (security_invoker=true) as
 select category,count(*) sessions,sum(fee) revenue,avg(fee) average_fee
 from public."ConsultationSession" where status='Completed' group by 1;
create view public.vw_client_rfm_segments with (security_invoker=true) as
 select p."contactId",max(s."startsAt") last_visit,count(*) frequency,sum(s.fee) lifetime_value,
 case when max(s."startsAt")<now()-interval '90 days' then 'At risk' when count(*)>=3 then 'Loyal' when count(*)=2 then 'Repeat' else 'New' end segment
 from public."ConsultationSession" s join public."AstrologyProfile" p on p.id=s."profileId" where s.status='Completed' group by 1;
create view public.vw_funnel_by_source with (security_invoker=true) as
 select source,count(*) bookings,count(*) filter(where status='Completed') completed,count(*) filter(where status='Cancelled') cancelled
 from public."ConsultationSession" group by 1;
alter table public."AstrologyProfile" enable row level security;
alter table public."AstrologerProfile" enable row level security;
alter table public."ConsultationSession" enable row level security;
alter table public."RemedyOrder" enable row level security;
alter table public."DailyAnalyticsSnapshot" enable row level security;
revoke all on public."AstrologyProfile",public."AstrologerProfile",public."ConsultationSession",public."RemedyOrder",public."DailyAnalyticsSnapshot",
 public.vw_astrologer_unit_economics,public.vw_problem_category_performance,public.vw_client_rfm_segments,public.vw_funnel_by_source from public,anon,authenticated;
insert into public."crm_Opportunities_Sales_Stages" (id,name,"order",probability)
select gen_random_uuid(),stage,seq::integer,least(100,seq*15) from unnest(array['New Inquiry','Birth Details Verified','Astrologer Matched','Paid / Scheduled','Consultation Done','Remedy Pitched','Repeat Client']) with ordinality stages(stage,seq)
where not exists(select 1 from public."crm_Opportunities_Sales_Stages" t where t.name=stages.stage);
