# Astrotalk internal CRM: research and implementation

Research date: 23 December 2026. Public evidence does not establish Astrotalk's exact department count, reporting lines, headcounts, internal systems or approved requirements. The 12 workspaces below are a proposed operating model, not a claim that Astrotalk has exactly 12 departments. Job listings can be expired or describe overlapping teams. Validate this model with actual department owners before rollout.

## Department map and useful workflows

| Proposed workspace | Evidence / confidence | Work the CRM should support | Existing foundation |
| --- | --- | --- | --- |
| Customer support | Official help page and support hiring; high | Consultation complaints, recharge issues, refund requests, escalation ownership | Contacts, email; new shared case queue |
| Astrologer operations | Official help page and operations hiring; high | Screening, onboarding, partner queries, profile and availability issues | Contacts, documents, tasks; new onboarding cases |
| Quality & trust | Operations/compliance hiring; high for function, uncertain separate department | Audit queues, policy complaints, escalation evidence and decisions | New quality review cases |
| Finance & payments | Official payout support and support escalation hiring; high for function | Reconciliation exceptions, payout investigations, approved refund requests | Invoices; new finance cases |
| Astromall & fulfilment | Official store returns policy; high for function | Order issues, return eligibility review, replacement coordination | Orders, products; new store cases |
| Sales & conversion | Remedy sales hiring; high for function | Requested callbacks, follow-up records and purchase enquiries | Leads, opportunities, activities |
| Marketing & growth | Founder hiring post and marketing analyst listing; high | Campaign briefs, creator coordination, attribution requests | Campaigns, templates, target lists |
| Product & design | Support hiring names product; design grouping inferred | Recurring complaint themes, feature intake and experience review | Projects, tasks; new product cases |
| Engineering & IT | Support hiring names tech; internal IT grouping inferred | Incident triage, bugs and employee access requests | Projects; new engineering cases |
| Data & analytics | Astrotalk business analyst hiring; high for function | Metric definitions, reporting intake, data quality issues | Reports; new analytics cases |
| People & recruitment | HR hiring; high | Hiring requests, interview coordination, employee onboarding | Vacancies, applicant imports, interview calendar, private CVs and team cases |
| Leadership & business operations | Founder's office hiring; medium | Cross-team blockers, operating reviews, initiative follow-through | Dashboards, reports; new operations cases |

## Sources

- [Astrotalk official customer care](https://astrotalk.com/contact-us): distinguishes user recharge/refund/wallet/chat help from astrologer account/payout/profile/session help.
- [Astrotalk support and escalations hiring](https://in.linkedin.com/jobs/view/customer-support-executive-voice-escalations-in-noida-at-astrotalk-4496544895): case ownership and coordination with payments, tech, product and consultant management.
- [Astrotalk operations and compliance hiring](https://in.linkedin.com/jobs/view/operations-compliance-executive-in-noida-at-astrotalk-4483760941): astrologer interviews, Astromall compliance audits and case records.
- [Astrotalk remedy sales hiring](https://in.linkedin.com/jobs/view/sales-executive-in-noida-at-astrotalk-4493934985): remedy purchase enquiries, follow-ups and conversion tracking.
- [Official Astrotalk Store refund policy](https://reports.astrotalk.com/policies/refund-policy): return/replacement eligibility, evidence and approval. This is a store policy; do not apply it to consultation refunds. Recheck the policy before automation.
- [Astrotalk HR hiring](https://in.linkedin.com/jobs/view/human-resources-executive-at-astrotalk-4474241677): recruitment pipeline, interviews, records and joining coordination.
- [Astrotalk business analyst hiring](https://www.linkedin.com/posts/astrotalk-online-astrology-predictions_hiring-businessanalyst-astrotalk-activity-7354490361043406848-sXnq): analytics hiring and SQL/reporting skills.
- [Founder marketing hiring post](https://www.linkedin.com/posts/puneet-gupta-13ba9713_marketing-is-easy-when-you-have-the-right-activity-7417422818746773505-9Eyo): content, performance marketing and product-led growth.
- [Marketing analyst listing](https://jobs.leftlanecap.com/companies/astrotalk-2/jobs/40253431-marketing-data-analyst): marketing analysis and cross-team collaboration; historical listing.
- [Founder's office, marketing and operations hiring](https://www.linkedin.com/posts/anushka-garg-343359241_astrotalk-is-looking-for-driven-analytical-activity-7426857875983200256-JWbG): supporting evidence for the proposed leadership workspace.

## What changed

The existing NextCRM is a broad B2B CRM with accounts, leads, opportunities, orders, invoices, campaigns, documents, projects and role-based access. Changing labels alone would not solve Astrotalk's operational work. A new `/astrotalk` workspace adds persisted cross-functional cases alongside the existing modules:

- Department-specific workflow intake, title, description, external reference and priority.
- Department membership managed by administrators. Active internal employees only; partners are refused by the existing authentication layer. Managers do not gain cross-department access automatically. Administrators can see all cases.
- Server-enforced department scope on reads and writes, including the source and destination of handoffs.
- Open, in-progress, waiting and resolved states; a resolution of at least 10 characters is required to close.
- Proposed elapsed-time targets of 4/24/72 hours, overdue visibility and access-scoped summary counts. No automatic notifications or promises of Astrotalk-approved SLAs.
- Case updates record the actor, time, transition and note. The case drawer shows the latest 25 events. Database administrators can still alter records.
- Search by title, case number or reference and filter by department, workflow, priority and queue. Each page contains up to 20 cases.

Staff can claim a case, set a follow-up in India time, and return a case to the team queue. Once claimed, only the owner or an administrator can edit it. A handoff requires a note, keeps the original workflow and deadline, and clears the individual assignment. Only an administrator can hand off a case across departments. Removing membership releases active cases assigned in that department. The workload report links to the underlying queues. Shift routing, private evidence uploads, configurable targets and full history pagination remain rollout work.

## Department tools and customization

Open **AI assistant** on an active record to review next steps or a message draft for its workflow. **Add to note** appends the suggestion to the editable form. Review it before saving.

Open **Today & AI helper** in a department and select a workflow. The stage counts, missing checks and ranked queue use the current desk records. Select an urgency filter to narrow the review queue. The brief covers the selected workflow across all open records.

Each department has a specialist review, a daily plan, handover notes, a bottleneck report and an editable message draft. The demo uses local calculations and templates. Staff can request an AI version in English, Hindi or Hinglish when an OpenAI key is configured. The server checks membership and rebuilds the summary from authorized records. It sends fixed instructions and aggregate counts only. Edited drafts stay in the browser. Review any output before copying it. No message, decision or change to a case happens automatically.

**Customize** changes the opening view, initial filter, sort order, card details, due-soon window, new-record defaults and AI preferences. Personal settings override the full department preset. Managers with department access and administrators can change **Department defaults**. Choose **Use department defaults** to remove a personal override. Changes to shared defaults appear when members reopen the department. Preview settings last for the current browser tab.

Apply the department preferences migration before rollout. Without it, desks remain usable with original defaults and show a storage warning in Customize. Use the existing server-side OpenAI key configuration and optional `CRM_ASSISTANT_MODEL` override for live generation. Run `node scripts/supabase/copilot-smoke.mjs` with a local preview and Playwright Chromium to check all 12 desks. The SQL permission test runs against the disposable CI database only.

## Supabase setup and migration

The application uses Supabase Postgres for existing modules. The new operations workspace now uses Supabase Auth, typed SDK queries, RLS and atomic database functions. See [Supabase migration status](supabase-migration.md) for the connected project, admin activation, configuration and verification steps. The exact company department count remains unverified.

The workspace currently uses English labels. Existing modules and their access rules remain in place; new memberships scope the new operations cases, not records in those modules.

## Validate with Astrotalk before production

Interview support, partner operations, finance and store owners first. Ask for their top recurring issues, current tools, weekly volumes, approval matrix, business hours, escalation rules, access boundaries and agreed success metrics. Confirm the remaining department map with HR and leadership.

Prioritise one end-to-end workflow: customer complaint → finance review → approved decision → support confirmation. Then partner screening → onboarding → quality review, and order issue → return review → fulfilment. Never infer eligibility or execute payments from a case status.

Real automation requires authorised connectors for customer and astrologer identities, consultation metadata, wallet/payment ledger, payouts, Astromall orders and shipping, telephony/chat, and HR/SSO. Define idempotency, signed webhook verification, reconciliation and approval controls before implementing writes. Link records by external IDs; do not copy private consultation transcripts or financial credentials into general CRM notes. Establish retention, deletion and field-level access requirements with the organisation.
