# FrostShield

**CodeTheCure Winter Hackathon · Track A — Patient Experience & Support**

FrostShield helps caregivers record symptoms and temperatures during winter, keep track of everyday preparations and bring a concise summary to an oncology visit.

> **Informational only — not a medical diagnosis.** Contact your oncology team for clinical advice. The alert rules have not been clinically validated. A Normal result means no configured rule fired in the last 24 hours. It cannot establish that someone is well.

**M001.27 live on `main`** · [04739aa](https://github.com/mahitss/Cure_Winter/commit/04739aaf20a78b29ceb901981de877fea04f7360) · [CI #52144148088](https://github.com/mahitss/Cure_Winter/actions/runs/52144148088) · Vercel `dpl_CZVFpouCMmEkomDMz5EzcWTFFRc7` · **207/207 local tests passed** (125 Vitest and 82 Playwright).

[Live demo](https://frostshield-delta.vercel.app/) · [2:45 walkthrough and Devpost kit](docs/DEMO_SCRIPT.md) · [Screenshot gallery](docs/screenshots/)

## Try the demo

1. Open [FrostShield](https://frostshield-delta.vercel.app/) in a fresh browser profile. On **Overview**, switch from **Watch (Default)** to **Urgent Spike** for a fictional 101.6°F reading with chills. Hover or tab through chart points. Pattern insights describe sustained elevation, rebounds, gaps and declines independently of the alert rules.
2. Select **Preview Handoff** to inspect the read-only snapshot and locally generated QR. Close the preview, then open **Symptom & Fever Log**. Type `101.8 fever, chills 20m ago` into Quick Log and choose **Parse**, or use **Speak entry** where supported. Check the fields before selecting **Add Entry**.
3. Open **Winter Safety Checklist**. Add a task, check it off and review progress.
4. Open **Clinic Summary** to review the profile, 24-hour alerts, readings, symptoms and unfinished tasks. **Print / Save as PDF** opens the browser print dialog. Notes are omitted. Long records can span pages.

**Clear Data** removes the current record and saves a blank personal profile with unchecked default tasks. **Reset Demo** replaces the record with fresh samples. Both require confirmation. Use fictional information for evaluation.

## Check-ins and clinic history

- **Latest Temperature** shows time since the last temperature reading in English or Hindi. A gentle highlight appears after more than eight hours. It is informational and does not change the alert.
- **Clinic Summary** starts at **72 Hours** each time you open the tab. Use **7 Days** or **All** to expand the table and temperature chart. The printed heading shows the range. The buttons disappear in print. Long histories can span multiple pages. The alert and encrypted snapshot keep their 24-hour windows. CSV and JSON exports retain the complete record.

## Caregiver controls

- **Copy Family Update** on Overview and Clinic Summary copies a localized message for WhatsApp or SMS. It omits names, phone numbers, private notes and questions. Review the remaining health information before sharing. The app sends nothing automatically.
- Use **Add to notes** to record warm fluids, rest, a temperature recheck or contact with the care team. Review the draft before saving.

- Select **A** or **A+** for standard or 115% text. The browser stores this preference under `frostshield_scale_v1`.
- Open **Show Nurse Card** from Overview or Clinic Summary to show the current alert, cycle day, latest temperature and timestamp, symptoms from the past 24 hours, team phone and first three questions. Close with Escape or **Close**.
- In the log, use a starter chip, typed text or **Voice Quick Log** to prepare a draft. Review the temperature, symptoms and time before saving.

- Choose **EN** or **हिन्दी** in the header. Navigation, alert guidance, the disclaimer, Quick Start and common actions switch languages. The preference uses `frostshield_lang_v1` separately from patient backups. Symptom chips, checklist categories, forms and backup controls use the selected language. Quick Log understands English. CSV headers and JSON keys stay unchanged. User-entered text stays as written.
- In Demo mode, open **Simulate Alert** to explore hypothetical temperatures and symptoms. Try 101.5°F, then include two earlier samples to see sustained elevation. Only the simulator uses these samples. The separate Watch and Urgent Spike buttons replace demo readings.
- **Export Reminders (.ics)** in Care Profile or the visit card downloads a calendar file offline. Import it once into a private calendar. It requests 08:00 and 20:00 local temperature checks over 14 days starting tomorrow, plus a date-only clinic appointment if saved. Check notification settings in the receiving app. Editing FrostShield does not update imported events.

## Daily checklist and history filters

- **Quick Start** appears on the demo Overview. Jump directly to the log, checklist or summary. Dismissing it lasts across views until the page reloads or you reset the demo.
- **Winter Safety Checklist** uses the device's local calendar. At midnight, or on reopening the app, the previous recorded date and completion count appear above the tasks. All tasks, including custom items, start unchecked for the new day. Only one previous summary is kept. Skipped dates are not filled in.
- **Older v1 backups** without a checklist date start on the import date with their checked items intact. Dated backups from earlier days roll forward when restored. The storage key is unchanged.
- **Watch & Urgent** evaluates each entry at the time it was recorded, so older readings remain searchable. The live banner still considers all entries in the last 24 hours and can combine symptoms across entries. Filters do not affect the banner.
- Select one or more symptom chips to match any selected symptom. Search notes and symptom labels to narrow that selection. **Clear filters** restores the complete history. **Export CSV · All entries** includes every log, even when filters hide rows.

## Offline use and clinic preparation

1. Open the production site over HTTPS or run a local production build on localhost. Wait for **Available offline on this device** in the footer before disconnecting. Use the browser's install command or Add to Home Screen if offered. Reopen the same site in the same browser profile. The development server does not register the service worker.
2. Edit **Care Profile** to set or remove the next clinic date. The overview countdown uses local calendar days. Past visits display their date.
3. In **Clinic Summary**, save up to 20 questions of 200 characters each. Print preview includes saved questions and blank space for handwriting. Longer records can use additional pages so no questions are silently omitted.
4. **Export CSV** in the symptom log downloads the original timestamps, readings, units, symptoms, cycle days and notes. Cells with spreadsheet formula prefixes receive a leading apostrophe. Keep the unencrypted file private. Use JSON for restores.

The worker fetches the home page from the network first and falls back to the cached shell. It caches the public manifest, icons and static JavaScript and CSS, separately from personal records. Offline use depends on the browser retaining site data. Browser cleanup or eviction can remove the cached app or records. Keep a private backup. Older v1 backups work without questions or a visit date.

## Caregiver handoff and backups

In **Clinic Summary**, add an optional shift handover of up to 200 characters. Check the note and saved questions for identifying details, then select **Create encrypted link**. The note lives in the draft and encrypted snapshot, outside the saved record. Editing it removes the displayed link but cannot invalidate previously shared copies.

Scan the inline SVG using a trusted device or use **Copy link**. QR encoding runs entirely in the browser. Links beyond the QR byte limit still support copying. The recipient sees the previous 24 hours relative to the snapshot time. The demo scenario switcher is absent in personal mode.

- **Temperature Trend** on Overview plots the last 24 hours in the profile unit. Clinic Summary uses the same unit for the selected range. Dashed lines identify Watch at 99.5°F / 37.5°C and Urgent at 100.4°F / 38.0°C. Display values round to one decimal. The original readings determine alerts.
- **Copy Note for Oncology Team** copies cycle day, current status, latest recorded temperature with timestamp, symptoms reported over 24 hours and a disclaimer. The latest reading may predate that window. The note excludes names, phone numbers and free-text notes. If clipboard access fails, select the read-only preview to copy manually. Copying does not send a message.
- In **Care Profile**, save a phone number to enable **Call Oncology Team** on both views. Confirming a new personal profile from the demo discards the sample logs and resets the checklist.
- **Export Backup** downloads all records, including notes and profile details, as an unencrypted `frostshield-backup-YYYY-MM-DD.json` file. Keep the file and clipboard private. Clearing browser data does not delete downloaded copies.
- **Import Backup** accepts a version 1 FrostShield JSON file up to 1,000,000 bytes. Review the record type and count before confirming replacement. Invalid files leave current data untouched. Demo backups remain labeled. Files larger than the limit can be exported but cannot be restored through this importer.
- Use Tab to reach the active navigation tab. Left and Right switch views. Home and End jump to the first and last views.

## Run locally

Use Node.js 22.12 or newer in the 22.x line and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No account, environment variables, database or API keys are required.

## Verify a release candidate

See the [release report](docs/RELEASE_REPORT.md) for M001.27 production evidence and the limits of the browser tests.

Stop the development server before building. Install the Playwright Chromium binary once per browser revision if it is missing.

```sh
npm run lint
npx tsc --noEmit
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Vitest runs the unit and rendering tests. Playwright starts the existing production build using `npm run start` on `127.0.0.1:3184`. Keep that port free. Rebuild after application changes. Tests use fresh Chromium contexts for desktop (1440×900) and touch-enabled mobile emulation (390×844). To reproduce one project, run `npm run test:e2e -- --project=mobile-390`. Failure screenshots stay under the ignored `test-results/` directory.

GitHub Actions runs a single Node 22 job on pushes and pull requests targeting `main`. It caches npm downloads and runs a clean install, lint, TypeScript, Vitest and the production build. Playwright runs locally before release to avoid browser downloads and extra hosted runner minutes. A feature-branch push alone does not trigger the workflow.

## Architecture and privacy

- Next.js App Router renders the shell. React loads the local record after mounting. TypeScript and Tailwind CSS support the four views in `src/components/`.
- `src/lib/schemas.ts` defines the Zod contracts. `storage.ts` validates reads and writes under `frostshield_state_v1`. Missing, corrupt or inaccessible records produce a labeled demo fallback. Reading alone does not overwrite the stored record.
- `src/lib/triage.ts` evaluates recent entries locally. It compares the original readings before rounding for display. There is no account system or cloud synchronization.
- **Speak entry** starts browser speech recognition only on request. The browser may send audio to its speech provider. Review the draft before saving. Typed Quick Log works offline.
- **Winter comfort** sends coordinates rounded to two decimal places to [Open-Meteo](https://open-meteo.com/) only after you request weather. Enter city coordinates to avoid sharing your device location. FrostShield caches the last outdoor reading and fetch time separately from records. Clearing site data removes this cache. The reading can be stale or from a different city.
- **Encrypted caregiver link** uses Web Crypto AES-256-GCM in a secure context. The URL fragment contains both the encrypted snapshot and its key. Anyone with the complete link or QR can read it or create a replacement. Verify the sender and snapshot time separately. Avoid public channels, URL shorteners and shared browser history. Links cannot be revoked. Anonymization omits profile name and phone, but questions and shift notes can still identify people. Log notes, checklist items and weather are excluded. Large snapshots require a printed summary instead. Opening a snapshot does not import it into local records.
- Browser localStorage is **unencrypted** and shared within the same browser profile and origin. Changing devices, browsers, ports or domains does not transfer records. Clearing site data can erase them. Avoid shared devices and protect exported PDFs separately.
- If a save fails, keep the tab open and use **Retry save** after restoring storage access. Unsaved changes may disappear on reload.

## Release preparation

For an authorized Vercel preview, use the repository root, Next.js preset, Node 22, `npm ci` and `npm run build`. No application secrets are needed. Verify the preview with fictional data on desktop and mobile, including reload, deletion and print preview. Confirm the production branch, hosting budget and owner approval before publishing. Retain the last verified deployment for rollback. Reverting a deployment does not restore browser records.

See the [engineering ledger](docs/ENGINEERING_LEDGER.md) and [product requirements](docs/PRD.md) for milestone scope and review status.
