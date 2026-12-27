# FrostShield · EOS v1.0 Engineering Release Report

M001.17 production · M001.18 candidate · 27 December 2026 · CodeTheCure Winter Hackathon · Track A

## 1. Repository integrity

Production runs [b94cb07](https://github.com/mahitss/Cure_Winter/commit/b94cb07a9c445410e65b85fbab5efbfb394c1028), fast-forwarded from af3ba68. [GitHub Actions run 52077611557](https://github.com/mahitss/Cure_Winter/actions/runs/52077611557) succeeded. The quality job took 40 seconds. The QR refinements on feat/m001-18-qr-scan-docs are pending approval and have not been deployed.

## 2. Product completeness

| Caregiver workflow | Included capabilities |
| --- | --- |
| Overview & Alert Strip | Watch and Urgent Spike scenarios, Preview Handoff, Quick Start, optional Open-Meteo winter comfort, deterministic alerts, interactive SVG trend and pattern insights, visit countdown, call link and copyable handoff |
| Symptom & Fever Log | Typed and voice Quick Log drafts, manual review and saving, deletion, filter by alert level or symptoms, search notes and export complete CSV history |
| Winter Safety Checklist | Custom tasks, daily local-date rollover on load and previous recorded day totals |
| Print/PDF Clinic Summary | Profile, alerts, history, saved questions, printable notes space, read-only AES-GCM caregiver link, local SVG QR and optional shift note |

Care Profile supports visit planning and validated JSON backup and restore. M001.6 added trends, handoff, backups and keyboard navigation. M001.7 added the offline PWA, questions, countdown and CSV. M001.8 added rollover, filters and Quick Start. M001.9 added tab synchronization, conflict handling, worker update prompts and social previews.

## 3. Architecture review

Next.js App Router, strict TypeScript and React provide the interface. Local deterministic triage and Zod validation run without a patient-data backend. Browser storage uses `frostshield_state_v1`. Optional fields support older backups. Tabs validate storage events and handle stale snapshots. The worker uses network-first navigation and cached static assets. The M001.18 candidate changes QR rendering and mask selection. It preserves the Watch and Urgent thresholds, record schemas, storage keys and dependency set.

## 4. Security assessment

- [Storage](../src/lib/storage.ts) rejects imports over 1,000,000 bytes before reading. The JSON reviver rejects nested or top-level `__proto__`, `prototype` and `constructor` keys. Zod checks the resulting record.
- [CSV export](../src/lib/csv.ts) quotes fields, doubles embedded quotes and prefixes a single quote for leading tab, CR, LF or formula operators including those after whitespace.
- No application secrets required. Tracked filename and common credential pattern checks found zero matches. Only tracked release files were archived for deployment. This limited screen cannot exclude every possible secret.
- Local records and exported files are unencrypted. Use fictional records for demonstrations and protect downloads and clipboard contents.

- Voice recognition can involve a browser provider. Typed parsing remains local. Weather requests send rounded coordinates only after opt-in. Cached weather is separate from patient records and does not change triage.
- Web Crypto encrypts the snapshot with AES-256-GCM. The key travels with the ciphertext in the URL fragment. Anyone with the QR or URL can read it. Review free text, verify the sender and avoid sharing publicly. Log notes are excluded. The optional 200-character shift note is shared inside the snapshot. The viewer bypasses record initialization.

## 5. Testing evidence

M001.17 shipped after 108 Vitest and 64 Playwright cases passed locally (172 total). Hosted CI covered install, lint, typecheck, unit tests and build. Speech and weather integrations used controlled browser mocks. Playwright and QR decoding were separate local checks.

**M001.18 candidate — 173/173 local tests passed.** Lint, TypeScript, 109 Vitest tests across 12 files, the Next.js production build and 64 Playwright cases passed. No hosted candidate CI or production deployment was performed.

OpenCV 5.0.0 decoded five consecutive fresh Urgent Spike preview screenshots per viewport from the local production build. Each decoded string matched its entire 789-character URL. The SVG retained crisp edges and four white modules on every side.

| Chromium viewport at 1× | SVG width | CSS pixels per module | Exact URL matches | External requests |
| --- | ---: | ---: | ---: | ---: |
| 1440 × 900 | 505px | 5 | 5/5 | 0 |
| 390 × 844 | 303px | 3 | 5/5 | 0 |

The earlier M001.17 live desktop check reached 3/5. The local and live URLs differ in length. A separate stress test with denser synthetic codes still produced misses. See the [engineering ledger](ENGINEERING_LEDGER.md) for counts and reproduction steps. Recheck the public URL after deployment.

## 6. UI/UX and accessibility

During M001.17, fresh Chromium 161.0.8219.4 contexts loaded the public URL. Both showed the FrostShield heading, Demo Data badge, non-diagnostic disclaimer, SVG chart and Quick Start region. The layout includes keyboard tabs and a labelled chart. Mobile used touch emulation. The Watch and Urgent Spike controls and Preview Handoff worked on both screens. The preview issued zero network requests.

| Viewport | Scroll / client width | Console errors | Uncaught errors | Failed requests or HTTP 4xx/5xx |
| --- | --- | --- | --- | --- |
| 1440 × 900 | 1440 / 1440 | 0 | 0 | 0 |
| 390 × 844 | 390 / 390 | 0 | 0 | 0 |

## 7. Infrastructure and deployment

[Production](https://frostshield-delta.vercel.app/) · Vercel Hobby · [dpl_75uJdNy2S5DBXcyycsaJ5BJydsDq](https://vercel.com/mahitsaxena44-6372s-projects/frostshield/75uJdNy2S5DBXcyycsaJ5BJydsDq) · READY · building stage 12,056 ms. The CLI deployed a Git archive of the release SHA. The project has no automatic Git deployment.

| Public GET | HTTP | Content-Type |
| --- | --- | --- |
| / | 200 | text/html, charset=utf-8 |
| /icon-512.png | 200 | image/png |
| /manifest.webmanifest | 200 | application/manifest+json, charset=utf-8 |
| /sw.js | 200 | application/javascript, charset=utf-8 |

Both contexts acquired a worker controller and reported `frostshield-shell-v2`. The three public assets matched repository bytes. The icon had a PNG signature, 512 × 512 dimensions and 22,232 bytes. Live HTML included Open Graph and Twitter titles, descriptions and absolute production icon URLs plus the Twitter summary card.

## 8. Documentation

[Setup and testing](../README.md) · [Product requirements](PRD.md) · [Engineering ledger](ENGINEERING_LEDGER.md) · [CI workflow](../.github/workflows/ci.yml) · [Browser tests](../tests/e2e)

## 9. Known limitations

Physical phone-camera QR scanning, real microphone recognition and live location permissions remain unverified. Use Copy link if a camera cannot scan the code. The product is informational and lacks clinical validation. Browser data can be cleared. Concurrent writes are not transactional and drafts remain tab-local. Offline startup requires initial online caching. Local Chromium covered offline restart and worker upgrades. Physical-device installation, production offline restart and existing-client upgrades remain unverified. Safari, Firefox, full assistive-technology testing, physical print pagination and external social-card rendering remain unverified.

## 10. Final verdict

**M001.17 deployed · M001.18 pending review**

Approval remains pending. Review the public demo and limitations before the January 4, 2027 freeze. Devpost submission is separate and due January 6, 2027 at 10:30 AM IST.
