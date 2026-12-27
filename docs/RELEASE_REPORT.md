# FrostShield · EOS v1.0 Engineering Release Report

M001.25 production · M001.26 candidate · 27 December 2026 · CodeTheCure Winter Hackathon · Track A

## 1. Repository integrity

**M001.25 live on `main`** at [a0ac3c1](https://github.com/mahitss/Cure_Winter/commit/a0ac3c15fe4f0be5c306751f11df3a46913fb47c). [CI #52141885112](https://github.com/mahitss/Cure_Winter/actions/runs/52141885112) passed the quality job in 37 seconds. Vercel deployment `dpl_2wKqX81mZK1Y5fgJMNWjpcbkCU4d` reached READY after a 15.796-second build.

**M001.26 · PENDING REVIEW** on `feat/m001-26-family-update-actions`. Copy Family Update prepares English or Hindi text for WhatsApp or SMS in Overview and Clinic Summary. The message includes the 24-hour alert, latest temperature and elapsed time, recent symptoms, cycle day and visit countdown where available, and a non-diagnostic disclaimer. It omits names, phone numbers, free-text notes and questions. Clipboard text still contains sensitive information. Review it and verify the recipient before sending. FrostShield sends no messages. If copying fails, select the text manually.

Four optional action chips append localized text to the draft notes. They preserve existing notes, skip duplicate actions and respect the 500-character limit. Only Add Entry saves the draft.

M001.26 local verification passed lint, strict TypeScript, production build and 207 tests (125 Vitest and 82 Playwright). Chromium verified clipboard content and fallback, unsaved note edits and zero horizontal overflow in English and Hindi at both text scales on 1440×900 and 390×844. No hosted deployment for this candidate.

## 2. Product completeness

| Caregiver workflow | Included capabilities |
| --- | --- |
| Overview & Alert Strip | Watch and Urgent Spike scenarios, Simulate Alert, Nurse / ER Card, Preview Handoff, Quick Start, optional Open-Meteo winter comfort, deterministic alerts, interactive SVG trend and pattern insights, visit countdown, call link and copyable handoff |
| Symptom & Fever Log | Voice Quick Log, typed drafts and three starter chips, manual review and saving, deletion, filter by alert level or symptoms, search notes and export complete CSV history |
| Winter Safety Checklist | Custom tasks, daily local-date rollover on load and previous recorded day totals |
| Print/PDF Clinic Summary | Profile, alerts, history, saved questions, printable notes space, read-only AES-GCM caregiver link, local SVG QR and optional shift note |

Care Profile supports offline .ics export for 14 days of morning and evening reminders plus a saved clinic date, visit planning and validated JSON backup and restore. M001.6 added trends, handoff, backups and keyboard navigation. M001.7 added the offline PWA, questions, countdown and CSV. M001.8 added rollover, filters and Quick Start. M001.9 added tab synchronization, conflict handling, worker update prompts and social previews.

## 3. Architecture review

Next.js App Router, strict TypeScript and React provide the interface. Local deterministic triage and Zod validation run without a patient-data backend. Browser storage uses `frostshield_state_v1`. Optional fields support older backups. Tabs validate storage events and handle stale snapshots. The worker uses network-first navigation and cached static assets. Language and A / A+ scale preferences use separate keys. M001.24 derives elapsed time and summary ranges in memory. The current triage window remains 24 hours with Watch at 99.5°F and Urgent at 100.4°F.

## 4. Security assessment

- [Storage](../src/lib/storage.ts) rejects imports over 1,000,000 bytes before reading. The JSON reviver rejects nested or top-level `__proto__`, `prototype` and `constructor` keys. Zod checks the resulting record.
- [CSV export](../src/lib/csv.ts) quotes fields, doubles embedded quotes and prefixes a single quote for leading tab, CR, LF or formula operators including those after whitespace.
- No application secrets required. Earlier tracked filename and common credential pattern checks found zero matches. Only tracked release files were archived for deployment. This limited screen cannot exclude every possible secret.
- Local records and exported files are unencrypted. Use fictional records for demonstrations and protect downloads and clipboard contents.

- Voice recognition can involve a browser provider. Typed parsing remains local. Weather requests send rounded coordinates only after opt-in. Cached weather is separate from patient records and does not change triage.
- Web Crypto encrypts the snapshot with AES-256-GCM. The key travels with the ciphertext in the URL fragment. Anyone with the QR or URL can read it. Review free text, verify the sender and avoid sharing publicly. Log notes are excluded. The optional 200-character shift note is shared inside the snapshot. The viewer bypasses record initialization.

## 5. Testing evidence

M001.24 passed 197 local checks (119 Vitest and 78 Playwright). M001.25 hosted CI covered installation, lint, strict TypeScript, Vitest and production build. Playwright runs locally. Voice and weather tests used controlled mocks.

M001.24 adds six Vitest cases for elapsed units, the eight-hour boundary and rolling windows. Two Playwright cases cover the range controls, table, chart, printed heading, current alert and bilingual layouts at both text scales. The range defaults to 72 hours, with 7 days and all history available. Long printouts can span pages.

**Historical M001.18 QR evidence**

OpenCV 5.0.0 decoded five consecutive fresh Urgent Spike preview screenshots per viewport from the local production build. Each decoded string matched its entire 789-character URL. The SVG retained crisp edges and four white modules on every side.

| Chromium viewport at 1× | SVG width | CSS pixels per module | Exact URL matches | External requests |
| --- | ---: | ---: | ---: | ---: |
| 1440 × 900 | 505px | 5 | 5/5 | 0 |
| 390 × 844 | 303px | 3 | 5/5 | 0 |

The earlier M001.17 live desktop check reached 3/5. The local and live URLs differ in length. A separate stress test with denser synthetic codes still produced misses. See the [engineering ledger](ENGINEERING_LEDGER.md) for counts and reproduction steps. Recheck the public URL after deployment.

## 6. UI/UX and accessibility

M001.25 live Chromium checks covered EN and हिन्दी at A and A+ on both viewports. With synthetic history, the chart and table each showed 4, 5, 6 and 4 entries when switching from 72 Hours to 7 Days to All and back. The elapsed badge was localized and the 24-hour alert stayed unchanged.

| Viewport | Scroll / client width | Console errors | Uncaught errors | Failed requests or HTTP 4xx/5xx |
| --- | --- | --- | --- | --- |
| 1440 × 900 | 1440 / 1440 | 0 | 0 | 0 |
| 390 × 844 | 390 / 390 | 0 | 0 | 0 |

## 7. Infrastructure and deployment

[Production](https://frostshield-delta.vercel.app/) · Vercel Hobby · [dpl_2wKqX81mZK1Y5fgJMNWjpcbkCU4d](https://vercel.com/mahitsaxena44-6372s-projects/frostshield/2wKqX81mZK1Y5fgJMNWjpcbkCU4d) · READY · build stage 15,796 ms. The CLI deployed a Git archive of the M001.25 release SHA.

| Public GET | HTTP | Content-Type |
| --- | --- | --- |
| / | 200 | text/html, charset=utf-8 |
| /icon-512.png | 200 | image/png |
| /manifest.webmanifest | 200 | application/manifest+json, charset=utf-8 |
| /sw.js | 200 | application/javascript, charset=utf-8 |

The M001.25 checks verified the PNG signature, manifest name and service worker content. M001.26 has not been deployed.

## 8. Documentation

[Setup and testing](../README.md) · [Product requirements](PRD.md) · [Engineering ledger](ENGINEERING_LEDGER.md) · [CI workflow](../.github/workflows/ci.yml) · [Browser tests](../tests/e2e)

## 9. Known limitations

External calendar notifications and independent Hindi review remain unverified. Physical phone-camera QR scanning, real microphone recognition and live location permissions remain unverified. Use Copy link if a camera cannot scan the code. The product is informational and lacks clinical validation. Browser data can be cleared. Concurrent writes are not transactional and drafts remain tab-local. Offline startup requires initial online caching. Local Chromium covered offline restart and worker upgrades. Physical-device installation, production offline restart and existing-client upgrades remain unverified. Safari, Firefox, full assistive-technology testing, physical print pagination and external social-card rendering remain unverified.

## 10. Final verdict

**M001.25 deployed · M001.26 PENDING REVIEW**

Approval remains pending. Review the public demo and limitations before the January 4, 2027 freeze. Devpost submission is separate and due January 6, 2027 at 10:30 AM IST.
