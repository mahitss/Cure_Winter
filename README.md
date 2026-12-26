# FrostShield

**CodeTheCure Winter Hackathon · Track A — Patient Experience & Support**

FrostShield helps caregivers record symptoms and temperatures during winter, keep track of everyday preparations and bring a concise summary to an oncology visit.

> **Informational only — not a medical diagnosis.** Contact your oncology team for clinical advice. The alert rules have not been clinically validated. A Normal result means no configured rule fired in the last 24 hours. It cannot establish that someone is well.

## Try the demo

1. Open **Overview**. The Demo Data badge identifies fictional records for cycle day 8. Review the Watch alert and open the care profile editor to change units.
2. Use **Symptom & Fever Log** to add a fictional entry. Try 100.4°F and Shortness of breath to see the configured Urgent banner. Refresh to check that the entry persists.
3. Open **Winter Safety Checklist**. Add a task, check it off and review progress.
4. Open **Clinic Summary** to review the profile, 24-hour alerts, readings, symptoms and unfinished tasks. **Print / Save as PDF** opens the browser print dialog. Notes are omitted. Long records can span pages.

**Clear Data** removes the current record and saves a blank personal profile with unchecked default tasks. **Reset Demo** replaces the record with fresh samples. Both require confirmation. Use fictional information for evaluation.

## Run locally

Use Node.js 22.12 or newer in the 22.x line and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No account, environment variables, database or API keys are required.

## Verify a release candidate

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
- `src/lib/triage.ts` evaluates recent entries locally. It compares the original readings before rounding for display. The app has no external data API, account system or cloud synchronization.
- Browser localStorage is **unencrypted** and shared within the same browser profile and origin. Changing devices, browsers, ports or domains does not transfer records. Clearing site data can erase them. Avoid shared devices and protect exported PDFs separately.
- If a save fails, keep the tab open and use **Retry save** after restoring storage access. Unsaved changes may disappear on reload. Local storage does not guarantee an offline cold start.
- Checklist items remain checked until changed or reset. There is no automatic daily rollover.

## Release preparation

For an authorized Vercel preview, use the repository root, Next.js preset, Node 22, `npm ci` and `npm run build`. No application secrets are needed. Verify the preview with fictional data on desktop and mobile, including reload, deletion and print preview. Confirm the production branch, hosting budget and owner approval before publishing. Retain the last verified deployment for rollback. Reverting a deployment does not restore browser records.

See the [engineering ledger](docs/ENGINEERING_LEDGER.md) and [product requirements](docs/PRD.md) for milestone scope and review status.
