# Astrotalk CRM

## Sign-in and access

Run `pnpm dev` and open [the workspace](http://localhost:3000/en/astrotalk). The local demo runs only in development. Use `hr@astrotalk.test`, `finance@astrotalk.test`, or `demo@astrotalk.test` with the value of CRM_PREVIEW_PASSWORD. The demo address opens all 12 sample departments and the consultation desk. HR and Finance each see one card. Production cards follow assigned memberships. Other demo addresses use the department ID at astrotalk.test. CRM_PREVIEW_SECRET signs the one-hour cookie. Sample records are kept in tab storage. Use fictional data only.

Real staff use Supabase Auth. An administrator adds the employee in Staff access. The employee verifies the same email and activates their account. Assign exactly one membership for one department. Assigning more grants access to each listed department. Only administrators can view all departments. A team member cannot change their permissions through the URL. The department board uses the same case and event tables as the team queue. Removing a membership releases outstanding assignments and revokes access.

| Department ID | Workspace | Measure |
|---|---|---|
| support | Support queue | Disputed value |
| astrologers | Partner pipeline | Hours onboarded |
| quality | Review queue | Average quality score |
| finance | Reconciliation | Open exposure |
| store | Order desk | In transit value |
| sales | Sales pipeline | Open pipeline |
| marketing | Campaign calendar | Planned spend |
| product | Product backlog | Reported impact |
| engineering | Incident desk | Reported impact |
| data | Reporting requests | Rows reviewed |
| people | Hiring pipeline | Positions filled |
| leadership | Initiative tracker | Mean progress |

Performance reflects current records. On-time completion includes only successful closures. Average time is elapsed time from creation to successful closure. Cancelled and declined items are excluded. Each record has a single owner and a priority target of 4, 24 or 72 hours. These are starting assumptions for department leads to adjust. No money moves, messages are sent or candidates are hired by changing an internal status.

## Department access

Employees and managers open their assigned workspace directly. Apply the single_department migration before rollout. Existing accounts with multiple memberships retain their assignments but cannot use a department until an administrator selects one. Review these accounts in the admin panel. Unassigned accounts also have no access. Administrators keep the department picker.

From the department picker, choose **Admin panel**. Search by name or email, select an employee and choose one department. Saving a replacement revokes the previous assignment and grants the new one together. Clear all and save to remove access to every team. Revocation returns active cases to their team queue. The last 25 grants and revocations identify the administrator who made each change. The panel manages operations memberships only. Separate legacy permissions are unchanged.

Live administrators can also add an employee with a work email and exactly one department. This creates an ordinary employee profile. Staff activate their account from the sign-in page. Administrators always have full access and cannot be promoted or demoted here.

For a local test, use demo@astrotalk.test. Change access for hr@astrotalk.test, return to department selection, sign out, then sign in as HR in the same browser. Demo permissions expire after one hour. Demo accounts are fixed and use fictional data. Run `node scripts/supabase/admin-smoke.mjs` to verify a grant, a revocation and refusal of unauthorized admin access.

## Business analytics

Each team can compare work opened in the last 7, 30 or 90 calendar days in India with the immediately preceding period. Select a category to open its records. The older backlog is separate from the current cohort.

Sales managers and administrators get aggregate order and product reports in the Sales workspace. Saving a rolling target updates that department, currency and period only. Assigning department access by itself does not promote an employee to manager. Manager roles come from the existing user directory. Demo logins in those six departments use sample manager views.

Paid sales use the current PAID status and order date, with VAT excluded. This view cannot reconcile refunds, payment timing, inventory or acquisition costs. Estimated margin applies today's unit cost when the product currency matches. A missing cost stays blank. The 30-day pace extrapolates the observed daily average. Compare like currencies and remember that today is incomplete. Use Create action to review a suggested follow-up, set an owner and save it to the department board.

### Sales breakdown

Select Week, Month, Year, Product, Area, City or Gender and a date range up to five years. ISO weeks start on Monday. Click a group to filter subsequent reports. For example, select Mumbai, choose an area and switch to Product. A product filter limits sales to the matching lines. Order counts are distinct within each group and must not be summed across products.

Area uses an imported locality first, then the shipping postal code or state. City falls back to shipping city. No location or gender is inferred from personal details. Gender reports omit groups with fewer than five distinct customer accounts, so displayed totals can be lower. Use aggregate data only for authorized reporting.

Live administrators can import up to 500 orders at once using the CSV template in Sales breakdown. The importer matches exact order numbers and replaces all optional dimensions for each matched order. Blank values remove previous overrides. Only supply self-reported gender when permitted. Duplicate or unknown orders reject the entire batch. The importer does not change orders or shipping addresses.

## Database and deployment

Use a single untracked `.env` in the root. Keep the server variables out of browser builds. Never publish the file.

- NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and NEXT_PUBLIC_APP_URL configure employee access.
- DATABASE_URL is the server-only Supabase Postgres Session pooler URL. Use the connection string from the project's Connect panel. This is needed for the original modules and the production consultation desk.
- BETTER_AUTH_SECRET and BETTER_AUTH_URL support existing logins. Preserve existing encryption keys for mail and API integrations.
- The application uses Supabase Postgres through the pg pool in `lib/supabase/base.ts`. The operations screens use Supabase Auth, row-level security and scoped RPCs. Existing NextCRM services continue to check their original permissions and use the shared SQL query layer, catalog, model types and plugin write hooks. They retain their separate login. The server driver has elevated access and must only be called from authorized server code.

The [project dashboard](https://supabase.com/dashboard/project/oksccqkgwgsnkktdnlgx) is in Mumbai. Versioned migrations live in `supabase/migrations`. Use the Supabase CLI or `node scripts/supabase/migrate.mjs` on a verified target. The baseline is for fresh projects. Never replay the baseline over an existing CRM. `supabase/history` preserves old upgrade SQL for historical tests only. These migrations do not import a separate company's production records.

## Checks

Run `node scripts/supabase/migration-inventory.mjs --check`, `pnpm exec tsc -p tsconfig.astrotalk.json`, and `pnpm exec jest --runInBand actions/astrotalk lib/supabase`. With the local server running, use `node scripts/supabase/desk-smoke.mjs` with SMOKE_BROWSER_CHANNEL set to an installed Playwright browser channel. Rollback-only SQL checks are under `supabase/tests`. Run full original module integration suites against an isolated test database before deployment.

The consultation workspace handles manual chart details, booking, commission calculation, remedy tracking and draft invoices. Live payment, shipping and calendar integrations, chart computation, automated reminders and AI reporting require separate setup or implementation.

## Recruitment and the daily helper

HR staff can create vacancies and import CSV or XLSX files under Recruitment. Job code must match the external job ID used when creating a LinkedIn job. Use Name and Email columns or First name, Last name and Email. Preview and correct invalid rows. A spreadsheet may contain only applicant details. Attach submitted PDF or DOCX files separately. The first upload creates the private hr-resumes bucket. Staff download links expire after 60 seconds. Staff use their authenticated session to manage recruitment. The unattended LinkedIn webhook requires a valid SUPABASE_SECRET_KEY on the application server. Keep it separate from the public publishable key.

For approved LinkedIn Apply Connect installations set LINKEDIN_APPLICATION_ID and LINKEDIN_CLIENT_SECRET for the child app. Supply https://YOUR-HOST/api/webhooks/linkedin as jobApplicationWebhookUrl on each onsite application job. Use the same origin for NEXT_PUBLIC_APP_URL. This endpoint validates signed events, stores applications once per vacancy and email, and retrieves submitted PDF or DOCX files up to 5 MB from supported LinkedIn media domains. Verify with partner test events before publishing a job. See [LinkedIn delivery requirements](https://learn.microsoft.com/en-us/linkedin/talent/apply-connect/receive-applications) and [Recruiter exports](https://www.linkedin.com/help/recruiter/answer/a7462754).

Open Today & AI helper for a local checklist, due reminders, handover text and calendar files. The optional OpenAI integration uses a configured employee key or OPENAI_API_KEY. It receives counts and procedures only and has no permission to change records. Demo sessions make no model calls.
