# FrostShield engineering ledger

## M001.28 · 2026-12-27 · Submission pack · PENDING REVIEW

M001.28 adds the [timed demo, Devpost abstract and judge Q&A](DEMO_SCRIPT.md) and [six production screenshots](screenshots/). Fresh Chromium sessions used only demo data. Each capture measured zero horizontal overflow. The first three desktop shots used 90%, 80% and 80% rendering scales to fit the content. The QR and mobile captures used 100%. OpenCV decoded the production snapshot URL from the QR PNG, and the generated link opened a read-only demo with 101.6°F. The QR is public and contains fictional data. No new application build or deployment was made.

## M001.27 · 2026-12-27 · Production

**M001.27 live on `main`** · [04739aa](https://github.com/mahitss/Cure_Winter/commit/04739aaf20a78b29ceb901981de877fea04f7360) · [CI #52144148088](https://github.com/mahitss/Cure_Winter/actions/runs/52144148088) · Vercel `dpl_CZVFpouCMmEkomDMz5EzcWTFFRc7` · **207/207 local tests passed** (125 Vitest and 82 Playwright).

The hosted quality job passed in 39 seconds. Vercel reached READY after a 15.731-second build. Desktop and mobile Chromium checked both languages and both text scales. Family updates copied from Overview and Clinic Summary omitted the synthetic name, phone, notes and questions. All four action chips edited the draft without saving. No horizontal overflow, console errors, runtime errors or failed requests were observed.

## M001.26 · 2026-12-27 · Released in M001.27

Developed on `feat/m001-26-family-update-actions`. Copy Family Update prepares English or Hindi text for WhatsApp or SMS in Overview and Clinic Summary. The message includes the 24-hour alert, latest temperature and elapsed time, recent symptoms, cycle day and visit countdown where available, and a non-diagnostic disclaimer. It omits names, phone numbers, free-text notes and questions. Clipboard text still contains sensitive information. Review it and verify the recipient before sending. FrostShield sends no messages. If copying fails, select the text manually.

Four optional action chips append localized text to the draft notes. They preserve existing notes, skip duplicate actions and respect the 500-character limit. Only Add Entry saves the draft.

M001.26 local verification passed lint, strict TypeScript, production build and 207 tests (125 Vitest and 82 Playwright). Chromium verified clipboard content and fallback, unsaved note edits and zero horizontal overflow in English and Hindi at both text scales on 1440×900 and 390×844.

## M001.25 · 2026-12-27 · Production

**M001.25 previous release** at [a0ac3c1](https://github.com/mahitss/Cure_Winter/commit/a0ac3c15fe4f0be5c306751f11df3a46913fb47c). [CI #52141885112](https://github.com/mahitss/Cure_Winter/actions/runs/52141885112) passed the quality job in 37 seconds. Vercel deployment `dpl_2wKqX81mZK1Y5fgJMNWjpcbkCU4d` reached READY after a 15.796-second build.

M001.25 live Chromium checks covered EN and हिन्दी at A and A+ on both viewports. With synthetic history, the chart and table each showed 4, 5, 6 and 4 entries when switching from 72 Hours to 7 Days to All and back. The elapsed badge was localized and the 24-hour alert stayed unchanged.

## M001.24 · 2026-12-27 · Released in M001.25

**M001.24** on `feat/m001-24-pulse-scope-docs` adds the elapsed badge and summary ranges. All 197 local checks passed (119 Vitest and 78 Playwright). Lint, TypeScript and the production build exited successfully. The seeded 72-hour summary fit one A4 page in Chromium for English standard text and Hindi A+.

Overview shows elapsed time since the newest recorded temperature. The existing refresh clock updates the label. After eight hours a subtle tint appears. Symptom-only entries do not reset the timer. The Clinic Summary defaults to a rolling 72 hours. Seven days and all history are available for the chart and table, with the range included in print. The current alert and handoff keep their 24-hour window. No new dependencies, saved fields or changes to clinical rules.

## M001.22–M001.23 · Production

**Production M001.23** is [0a16104](https://github.com/mahitss/Cure_Winter/commit/0a161043933ddf64b530d96d3bdf6a5a7b16baa1). [Hosted CI 52139710050](https://github.com/mahitss/Cure_Winter/actions/runs/52139710050) passed. M001.22 had 189 local checks (113 Vitest and 76 Playwright). Vercel deployment `dpl_K8Rs7M286aqd51spsgkr6GyutTAi` reached READY after a 16.580-second build. The four public endpoints returned HTTP 200. Production Chromium checked English and Hindi on desktop and mobile. A+ persisted at 115%, the Nurse / ER Card closed with Escape, and all three Quick Log starter chips populated drafts without saving. No overflow, console errors, runtime errors or failed requests were observed.

## M001.20–M001.21 · Released

English and Hindi labels, Simulate Alert, and offline .ics reminders shipped through [454076f](https://github.com/mahitss/Cure_Winter/commit/454076f). [CI 52137731594](https://github.com/mahitss/Cure_Winter/actions/runs/52137731594) passed. The language preference stays separate from backups. Browser tests compared CSV and JSON across languages.

## M001.19 · Released

Main advanced to `2f0fa73`, bringing the QR rendering changes into the release history. Voice Quick Log, the AES-GCM handoff with inline SVG QR and shift notes, and optional Open-Meteo context remain available. Historical scan evidence follows below.

## M001.18 · 2026-12-27 · Historical QR verification

Based on clean tracked main `b94cb07`. Branch `feat/m001-18-qr-scan-docs` keeps the existing four-module quiet zone and crispEdges, sets explicit white and black fills, and chooses whole CSS pixels per module from the container width. The encoder scores possible finder-like crosses when choosing among eight valid masks. An extra Vitest case covers fractional widths and the quiet zone. README and the release report now distinguish the production and candidate builds.

**Scan method.** In Chromium at 1440×900 and 390×844 (device scale 1), select Urgent Spike. Open Preview Handoff, capture the SVG element as a PNG, and compare OpenCV 5.0.0 QRCodeDetector.detectAndDecode output to the entire link field. Close and reopen for fresh encryption on every attempt. Use fictional records. Never upload QR images or print the key to logs.

**Observations.** Intermediate builds reached 5/5 desktop and 4/5 mobile, then 4/5 and 3/5. The revised mask scoring produced 5/5 desktop and 5/5 mobile in a consecutive local browser run, with 789-character links and no external requests. Production remains at M001.17. This sample does not establish universal scan reliability. In a separate stress test with 60 synthetic 97-module matrices, OpenCV decoded 54/60 at three pixels per module and 53/60 at five. Keep Copy link available and verify physical cameras before submission.

**Final local production build.** Lint, TypeScript, 109 Vitest tests, Next.js build and 64 Playwright tests passed (173 total). A second run against the production build on port 3184 decoded 5/5 desktop and 5/5 mobile links exactly. Both used 93-module matrices plus four white modules on every edge. The 505px desktop and 303px mobile SVGs used five and three CSS pixels per module respectively. No external requests occurred.

## M001.17 · 2026-12-27 · DEPLOYED

Fast-forwarded main from af3ba68 to b94cb07. [Hosted CI 52077611557](https://github.com/mahitss/Cure_Winter/actions/runs/52077611557) passed in 40 seconds. Vercel Hobby deployment `dpl_75uJdNy2S5DBXcyycsaJ5BJydsDq` was READY after a 12.056-second build stage. The homepage, PNG, manifest and service worker returned 200. Both Chromium viewport checks showed working demo scenarios and zero overflow or browser errors. The preview made zero network requests. Desktop screenshot decoding reached 3/5, motivating M001.18.

## M001.15–M001.16 · 2026-12-27 · SHIPPED IN M001.17

- `9facc55` added optional browser voice drafts, a read-only AES-256-GCM snapshot viewer and opt-in Open-Meteo weather. Local tests passed 104 Vitest and 60 Playwright cases. Voice and weather used mocks.
- `b94cb07` added inline QR generation, Watch and Urgent Spike scenarios, Preview Handoff and optional 200-character shift notes. Local tests passed 108 Vitest and 64 Playwright cases. The complete QR carries the key and should be treated as a private record.

## M001.10–M001.14 · 2026-12-27 · RELEASE HISTORY

- M001.10 deployed f4c69c3 after [CI 52067784462](https://github.com/mahitss/Cure_Winter/actions/runs/52067784462). Certification commit 12adb87 passed [CI 52068098740](https://github.com/mahitss/Cure_Winter/actions/runs/52068098740).
- M001.11 (5f78e79) tightened Overview and integrated the note action. M001.12 (44b7246) added responsive two-column layouts, document framing and keyboard chart inspection. Both passed 124 local tests.
- M001.13 (008fe95) added pattern insights and typed Quick Log with review before save. All 153 local tests passed. M001.14 reconciled PR #1 and deployed af3ba68 with the same application tree after [CI 52075153151](https://github.com/mahitss/Cure_Winter/actions/runs/52075153151).

## M001.9 · 2026-12-26 · PENDING REVIEW

**Scope.** Branched feat/m001-9-hardening-sync from clean 129cd2e621ffb824fd0bce72b01b98e3a5dd6d5f. Updated Companion, OfflineStatus, storage parsing, the service worker, layout metadata and CSS. Added tests/storage-sync.test.ts and tests/e2e/sync.spec.ts. Dependencies, schemas, triage and the v1 storage key are unchanged.

**Sync.** Accept validated localStorage events for frostshield_state_v1 only. Ignore malformed, removed and superseded payloads. Update the active view without echoing a write. Compare the last accepted snapshot before ordinary edits. After a failed save or detected conflict, let the caregiver choose the saved record or explicitly replace it. Clear Data now writes the blank record in one operation. This remains whole-record synchronization. Exactly simultaneous writes are not transactional, and unsent form drafts are not synchronized.

**Offline update.** Cache frostshield-shell-v2 replaces older numbered FrostShield caches at activation. The footer offers Update ready — Refresh for waiting installs. Only the accepting tab initiates a reload on controller change. Other tabs can refresh separately. The first install does not force a reload.

**Verification.** Local lint, typecheck, Vitest (74/74), build and Playwright (50/50 in 1.5 minutes) exited 0. Two isolated Chromium viewport projects covered bidirectional sync, corrupt and unrelated events, failed-save conflict resolution, 390px overflow, social metadata and a real waiting worker installed with an alternate script URL. Activation removed a v1 test cache, retained an unrelated cache and supported offline reload. A separate full Chromium restart with the server stopped returned HTTP 200 from the worker and showed a saved question. The only Playwright warning concerned terminal color variables.

**Release checks.** Open Graph and Twitter summary cards reference https://frostshield-delta.vercel.app/icon-512.png. The local build served the PNG with HTTP 200. The earlier production release returned HTTP 404 at that path on December 26. Verify the live image and platform previews after redeployment. No merge or deployment. Hosted CI for this branch, actual production worker upgrades, physical-device behavior and clinical validation remain UNVERIFIED.

## M001.8 · 2026-12-26 · PENDING REVIEW

**Scope.** Branched feat/m001-8-rollover-filters-guide from 470d67d6b4c948827bf5b6791e11dadf28fa375d. Added QuickStart, LogHistory and logFilters. Updated the checklist, overview, log, companion shell, CSS, schemas, storage, README and ledger. No dependency, triage or storage key change.

**Daily state.** Optional checklistDate and previousChecklistSummary keep v1 snapshots readable. Missing dates initialize to the local calendar date without discarding progress. A new day saves the last recorded date and counts, then clears checks while keeping every task. Skipped days do not generate fictional records. Check on mount, import, local midnight, focus and periodic refresh. Failed rollover saves show Retry save. An unreadable snapshot is not overwritten on initial load.

**History and guide.** Watch & Urgent uses evaluateTriage for one entry at its own timestamp. Any selected symptom matches, combined with the level and case-insensitive notes or symptom search. The live 24-hour alert and complete CSV export remain independent of the filtered table. The demo guide links to all three other views. Its dismissal lasts across tab changes until reload or Reset Demo.

**Evidence.** The first Vitest run failed one test because tests/polish.test.tsx assumed schemaVersion was the first JSON property and no longer inserted the invalid key. Changed that fixture to construct the key explicitly. Final lint, TypeScript, Vitest (64/64), build and Playwright (40/40 in 1.1 minutes) exited 0. tests/daily-history.test.ts checks v1 imports, rollover, schema bounds and history predicates. tests/e2e/daily-history.spec.ts checks all guide links, dismissal, filters, complete CSV output, overdue and open-midnight rollovers and failed-write retry on 1440px and 390px Chromium. No horizontal overflow in the tested views.

**Release boundary.** No merge or deployment. Hosted CI for this branch, real-device sleep and timezone transitions, multi-tab editing conflicts, production PWA updates and clinical validation remain UNVERIFIED. Back up records before rollback because older strict readers may reject the additional fields.

## M001.7 · 2026-12-26 · PENDING REVIEW

**Scope.** Branched feat/m001-7-pwa-questions-csv from clean 6dccba09b8fef885b29e0d4e35b9396be4ee3547. Added the manifest, shield and snowflake icons, production service worker and readiness status, visit countdown, saved summary questions, CSV export and tests. No new dependencies, backend or changes to triage thresholds.

**Offline behavior.** On first online production use, the worker caches the public root document after its referenced Next.js chunks, manifest and icons are available. Home navigation tries the network first and falls back to the cached shell. Matching assets use cache first. The worker does not cache user records or exports. Keep the shell free of server-rendered personal data. Bump the shell cache version for incompatible changes. Site data eviction can remove offline access.

**Data and printing.** Optional profile.nextVisitDate and top-level questions preserve the v1 storage key and accept legacy snapshots. The countdown compares local calendar days. Questions are trimmed, nonblank and limited to 20 entries of 200 characters. Saved questions print above two handwritten lines. Long records may continue onto additional pages. CSV uses original units, quotes fields, doubles embedded quotes and prefixes formula-like or leading control characters with an apostrophe. Downloads include private notes and are unencrypted.

**Verification.** Lint, strict TypeScript, Vitest (55/55), production build and Playwright (30/30) exited 0. tests/visit-export.test.ts covers CSV guards, v1 compatibility, dates and question bounds. tests/e2e/offline.spec.ts checks manifest, offline reload, persisted edits, CSV contents, countdown, one-page sample A4 output and layout at 1440 and 390 CSS pixels. A separate persistent Chromium profile reported zero installability errors. After closing Chromium and stopping the local server, a fresh offline browser process received HTTP 200 via the service worker and displayed its saved question. Playwright reported a terminal color environment warning.

**Release boundary.** No merge or production deployment. Physical-device installation and offline cold start, other browser engines, production CDN caching, actual printing, spreadsheet client behavior and clinical review remain UNVERIFIED. Recheck the deployed origin and back up records before testing rollback to older strict v1 readers that cannot accept the new optional fields.

## M001.6 · 2026-12-26 · PENDING REVIEW

**Scope.** Branched feat/m001-6-product-polish from clean main at 5df6305210d5c681bc5f3e946396580c6a642a14. Added the TemperatureChart, Handoff and Backup components, integrated Overview, Profile and Summary, updated Companion navigation, Alert live regions, print and focus styles, storage helpers, README and this ledger. No package, schema, triage or storage key changes.

**Decisions.** The SVG charts the same rolling 24 hours as the summary, ordered by timestamp. It displays normalized temperatures with dashed reference lines. Alerts still use original values. The handoff note includes the latest timestamped temperature even if older than the symptom window. It omits names, phone numbers and notes. Copying requires a user action and falls back to selectable text. Telephone links accept only normalized digits with an optional leading plus.

**Data integrity.** Validate exports with the existing schema. Reject imports over 1,000,000 bytes before reading. Reject malformed JSON, prototype-related keys, extra fields and incompatible schemas. Require confirmation and save successfully before updating the displayed record. Personal backups retain seeded=false. Sample backups retain their demo label so sample symptoms cannot silently become personal observations. Starting a personal profile from the demo asks before removing samples and resetting tasks. Local files and clipboard contents are unencrypted. Larger exports cannot be restored under this import limit.

**Verification.** Lint, strict TypeScript, Vitest (42/42), build and Playwright (22/22 in 31.6s) exited 0. tests/polish.test.tsx covers mixed units, sparse readings, note contents, strict import, injected keys and the byte limit. tests/e2e/polish.spec.ts checks clipboard success and denial, personal profile transition, call link, backup download, failed writes, reload, focus rings and layout. Updated tests/e2e/frostshield.spec.ts for tab semantics. Chromium at 1440 and 390 CSS pixels showed no horizontal overflow in tested flows. Inspected SVG screenshots. Sample summary produced one A4 page in both contexts. Playwright emitted a terminal color environment warning only.

**Review boundary.** No merge or production deployment. Real assistive technology, native dialer behavior, physical printers, other browser engines and clinical validation remain UNVERIFIED.

## M001.5 · 2026-12-26 · PENDING REVIEW

**Release commit.** Fast-forwarded local main from ca46079 to [d446d78cca0ee070f582c7d047621d0857511188](https://github.com/mahitss/Cure_Winter/commit/d446d78cca0ee070f582c7d047621d0857511188), pushed origin/main and changed GitHub's default branch to main. Verified remote HEAD and preserved all feature branches. This follow-up commit changes only the ledger.

**Hosted CI.** [FrostShield CI run 51978472618](https://github.com/mahitss/Cure_Winter/actions/runs/51978472618) completed with conclusion success for the release commit. The quality job passed checkout, Node setup, npm ci, lint, strict TypeScript, Vitest and production build.

**Production.** Deployed a clean git archive of that main commit with Vercel CLI 69.10.0 on the Hobby plan. [Public application](https://frostshield-delta.vercel.app/) · [Deployment details](https://vercel.com/mahitsaxena44-6372s-projects/frostshield/F3oFwjjvQPUtLhsN3ESzPbxzNrcY). Target production, state READY. No paid upgrades, secrets or app environment variables. This CLI deployment does not establish automatic deployment on future pushes.

**Live smoke verification.** Anonymous HTTP GET returned 200. An initial check lost the curly apostrophe in the Overview selector through PowerShell encoding. Reran with UTF-8. Fresh Chromium contexts at 1440×900 and 390×844 each returned 200, showed FrostShield, Demo Data and the non-diagnostic disclaimer, and reached all four views. No overview overflow, console errors, uncaught runtime errors or HTTP responses at 400 or above were observed. No real patient data was used.

**Freeze checks.** Before January 4, rerun the release suite after any code change, check native printing and a physical phone, and review the public demo with the owner. Clinical validation, offline cold start, other browser engines and real-device printing remain UNVERIFIED. Preserve this deployment for rollback of later changes. A deployment rollback cannot restore browser data. Devpost submission remains separate.

## M001.4 · 2026-12-26 · PENDING REVIEW

**Scope.** Branched feat/m001-4-e2e-ci-hardening from 17dc898cc90c4139bd2802121cdb42c2e3147993. Added playwright.config.ts, tests/e2e/frostshield.spec.ts, .github/workflows/ci.yml and README.md. Updated this ledger, package.json, package-lock.json and eslint.config.mjs. The application, triage rules, schemas and storage key remain unchanged.

**Evidence.** On Windows with Node 24.11.0, Playwright 1.66.1 reused cached Chromium revision 1260. The first run passed 10/12. Both quota tests matched the Next.js route announcer as well as the actual warning. Scoped the locator to the failed save alert, then reran all checks. Lint and strict typecheck exited 0, Vitest passed 34/34, the production build exited 0 and Playwright passed 12/12 in 14.8 seconds.

**Coverage.** Six journeys per project at 1440×900 and 390×844 cover demo framing, inline clear/reset, urgent temperature and breathing symptoms across reload and deletion, checklist persistence, summary printing and one failed write with retry. Checks include document overflow. Printing uses a window.print spy and emulated print CSS. Git ignore checks covered the generated failure screenshot, report and build output.

**Release gates.** The read-only Node 22 workflow runs install, lint, typecheck, Vitest and build on pushes and pull requests to main. Run Playwright locally against a fresh build before release. Workflow YAML parsed locally. Remote main was absent during inspection and remote HEAD pointed to feat/m001-2-data-triage-engine. Establish the intended main branch with owner approval before verifying hosted CI. No branch policy changes, merge or deployment. Hosted CI, runner budget, Vercel preview, real devices, native printing, offline cold start and clinical review remain UNVERIFIED.

## M001.3 · 2026-12-26 · PENDING REVIEW

**Scope.** Branched feat/m001-3-clinical-ui from d1d9d4e9b7ad2ebd45c2ed4cb4855eacb16f7307. Updated src/app/page.tsx, src/app/globals.css and this ledger. Added components under src/components for layout (Companion), features (Overview, Profile, Log, Checklist, Summary) and shared UI (Alert, Records, care). Added tests/clinical.test.tsx. No changes to dependencies, storage key, schemas or thresholds.

**Behavior.** The initial render contains the identity and disclaimer. The mount effect loads validated local data, with no automatic write. Alerts refresh on edits, navigation, focus and every 30 seconds. Recent counts and the clinic table cover the last 24 hours. The full log is newest first. Display units follow the profile. The checklist retains its status until changed. Custom items use a custom- ID prefix.

**Privacy.** Reset Demo replaces all data with labeled samples. Clear Data removes the snapshot and saves an anonymous personal record with no logs and unchecked default tasks so reload does not restore samples. Both require confirmation. Save failures retain the in-memory changes and offer retry. Only print on a trusted device. The sheet excludes free-text notes. Large histories may span pages to preserve clinical information.

**Evidence.** ESLint, strict TypeScript, Vitest (34/34 in four files) and production build exited 0. Chromium smoke checks against the local production build showed overview widths of 1440 and 390 CSS pixels and all other views at 390 without horizontal overflow. The demo printed to one PDF page. Confirmed normal copy after clearing, urgent at 100.4°F across reload, deletion to empty, custom checklist addition and toggle, and warning on simulated failed write.

**Limits.** Playwright desktop/mobile E2E is reserved for M001.4. Physical devices, other print engines, full accessibility, offline cold start and clinical validation remain UNVERIFIED. Local storage is shared within a browser profile and is not encrypted by the app. No deployment or merge.

## M001.2 · 2026-12-26 · PENDING REVIEW

**Scope.** Started from clean main at ca46079ccfa2c74e0ad4575aa504a5dc552e16d5. Configured origin for mahitss/Cure_Winter and created feat/m001-2-data-triage-engine. Updated this ledger and src/lib/{schemas,storage,triage}.ts. Added src/lib/__tests__/{storage,triage}.test.ts. No dependency, API, backend, UI or deployment changes.

**Storage contract.** Validate the full version 1 snapshot before reading or writing frostshield_state_v1. Notes trim to at most 500 characters. Anonymous profiles omit the name. The 25–45°C and 77–113°F bounds are data entry guards only. Missing, unreadable or invalid data returns an anonymous seeded demo without writing. Save and clear report boolean success. Reset returns the new state and a persisted flag. Clearing removes only this key.

**Privacy and integration.** Browser storage is unencrypted and shared within a browser profile and origin. In M001.3 clearly label seeded data, prevent mixing it with real entries, avoid automatic writes after fallback, report persistence failures and confirm destructive actions. Do not display the demo watch result as a patient's own alert. No real patient information was used.

**Rules.** Evaluate validated logs from the inclusive last 24 hours by default, excluding future entries. Compare original units before display rounding. Urgent takes precedence at 100.4°F or 38°C and above, or for shortness of breath, confusion or bleeding. Watch starts at 99.5°F or 37.5°C below urgent, or at two distinct eligible tags across the window (chills, cough, mouth sores, cold sensitivity, nausea, pain). Repeated tags count once. Normal means no rule fired. Missing entries have a separate headline. All levels carry the disclaimer.

**Safety review.** The [CDC chemotherapy fever guidance](https://www.cdc.gov/cancer-preventing-infections/patients/fever.html) and [MedlinePlus emergency signs](https://medlineplus.gov/ency/article/001927.htm) informed urgency wording. The owner's watch range, symptom aggregation, any-bleeding rule and time window are product rules. Clinical validity is UNVERIFIED. Obtain oncology review before patient use.

**Verification.** Baseline smoke test passed before edits. Lint, strict typecheck, Vitest (31 tests across 3 files) and production build exited 0. Tests cover thresholds, time bounds, distinct symptoms, priority, invalid snapshots, quota errors, SSR, scoped deletion and reset. Storage tests use browser doubles. Real browser persistence and offline reopening are UNVERIFIED. Keep main unchanged pending review.

## M001.1 · 2026-12-26 · PENDING REVIEW

**Scope.** Initialize the root workspace, landing shell, component boundaries, library stubs and verification harness. The workspace began empty without a Git repository. A preliminary discovery draft was withdrawn when the owner supplied the FrostShield brief. No user files were replaced.

**Stack decision.** Use Next.js App Router with a static server-rendered page, strict TypeScript, Tailwind CSS, system fonts and Lucide icons. Keep runtime data services out of the ₹0 baseline. Zod is reserved for M001.2. Use ESLint and a Vitest server-render smoke test to check the shell without a browser dependency.

**Local reproduction.** Baseline environment is Windows, Node 24.11.0, npm 11.6.1 and Git 2.52.0. Run `npm ci` then `npm run dev`. For release checks run `npm run lint`, `npx tsc --noEmit`, `npm test` and `npm run build`. Use `npm start` after building to serve locally.

**Traceability.** See [product requirements](PRD.md). The shell lives in src/app, tests/home.test.tsx checks its copy, src/components reserves layout, UI and feature folders, and src/lib reserves schema, storage and triage modules. No clinical rules, persistent records, API routes or database migrations exist.

**Verification.** Lint, strict typecheck, Vitest (1/1) and production build each exited 0. The static home HTML contains the identity, description and disclaimer. npm reported zero known vulnerabilities. Git ignore checks covered environment files, dependencies and generated output.

**Maintenance.** npm flagged ESLint 9.39.5 as unsupported. The installed React, JSX accessibility and import plugins declare peer support through ESLint 9. Revisit the lint stack when compatible upgrades are available.

**Review boundary.** No remote, push or deployment. Browser layout and accessibility are UNVERIFIED. Offline reopening, local data validation and the four product screens remain future work. Review M001.2 data contracts and privacy behavior before implementing persistence.
