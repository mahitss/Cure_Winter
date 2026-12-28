# FrostShield · v2.0.0 Devpost submission sheet

CodeTheCure Winter Hackathon · Track A · Patient Experience & Support

Copy each field below into Devpost. The checklist is for the submitter.

## Project name

FrostShield

## One-line tagline

Track symptoms, share a caregiver handoff and prepare for oncology visits, even when winter disrupts connectivity.

## Inspiration

Imagine taking over an evening shift for a relative in cancer treatment. Someone remembers a fever. Someone else remembers a phone call. Nobody is sure when the temperature was last checked.

We wanted the next caregiver to find the reading, its age and the symptoms reported alongside it on one screen. Winter adds practical concerns, from cold sensitivity to interrupted travel. A family should be able to keep a record even when the connection drops.

## What it does

FrostShield is a bilingual, offline-capable web app for patients and caregivers. The Overview shows the latest temperature, time since the last check, a trend chart and a plain-language explanation of any alert. Three shaded zones show where readings fall, and a chip shows the change since the previous check. A guided check asks about temperature, symptoms and chemotherapy timing. It puts the details needed for a call on one card without saving those answers. A daily checklist helps families track winter preparations.

Caregivers can type a short English note, use voice input where supported or tap a starter. They review the draft before saving. English and Hindi labels, larger text and a full-screen Nurse / ER Card make the same record easier to use in different settings.

From Clinic Summary or the Nurse Card, caregivers can download a 1080 × 680 emergency wallet card. The oncology phone number and encrypted QR are both off by default.

For a family chat, one tap copies an update that leaves out names, phone numbers, private notes and questions. For a shift change, an encrypted QR opens a read-only snapshot. At the clinic, families can print a selected period of readings with their saved questions.

FrostShield is informational and has no clinical validation. It cannot diagnose illness or rule it out. Contact your oncology team for clinical advice.

## How we built it

We built the interface with Next.js, React, strict TypeScript and Tailwind CSS. Zod checks records and imported backups. A service worker caches the app so core tracking works offline after setup. The browser stores the records locally without a patient database.

Deterministic rules evaluate the last 24 hours. SVG renders the chart and handoff QR. Canvas creates the wallet PNG on the device. Web Crypto encrypts the handoff with AES-256-GCM. The browser creates CSV files, calendar reminders and printable summaries. Optional weather context uses Open-Meteo and never changes an alert. We ran the hackathon build on Vercel Hobby with no paid APIs.

Local storage and downloaded backups are unencrypted. The full handoff link contains its key, so anyone with the link or QR can read it. Browser speech recognition may use an external service. Typed entry remains available offline.

## Challenges we ran into

A clinician may want a week of history while the caregiver needs to know what changed today. We separated the printable range from the alert window. We tested this with older elevated readings and checked that expanding the chart and table left the current alert unchanged.

QR reliability was another challenge. Early desktop screenshots decoded inconsistently. We tested the rendered code, adjusted module sizing and kept a white margin around it. Copy Link provides a fallback for cameras that struggle with dense codes.

## Accomplishments that we're proud of

We made one record useful in three different conversations. A family member gets a short update, the next caregiver gets a snapshot and a nurse can read the key details directly from the phone.

FrostShield v2.0.0 passed 214/214 local tests (128 Vitest and 86 Playwright). On the live site, we completed the wizard without changing stored records and downloaded the wallet PNG in English and Hindi. Both text sizes fit a 390-pixel viewport without horizontal scrolling.

## What we learned

More detail is useful only when the reader needs it. The nurse card needs a clear timestamp. A family message needs restraint. A clinic summary needs enough history to show a pattern. Giving each audience a different view helped us decide what to include and what to leave private.

We also learned to test what people actually receive. Reading the clipboard back let us check for private details that a successful copy notification alone would never reveal.

## What's next for FrostShield

We want to test the handoff with caregivers and oncology nurses, arrange an independent review of the Hindi wording, and evaluate the interface with screen readers and lower-cost phones. We also want to improve protection for records on shared devices. Any clinical use of the alert rules would require appropriate clinical review and validation.

## Built With

Enter these as individual tags.

Next.js, React, TypeScript, Tailwind CSS, Zod, Web Crypto API, Web Speech API, Service Workers, Progressive Web App, SVG, HTML Canvas, Open-Meteo, Vitest, Playwright, GitHub Actions, Vercel

## Try it out

| Link label | URL |
| --- | --- |
| Live app | https://frostshield-delta.vercel.app/ |
| GitHub repository | https://github.com/mahitss/Cure_Winter |
| v2.0.0 release | https://github.com/mahitss/Cure_Winter/releases/tag/v2.0.0 |
| Screenshot gallery | https://github.com/mahitss/Cure_Winter/tree/docs/m002-3-v2-submission-pack/docs/screenshots |

## Submitter only · Final five-minute checklist

### Release evidence

- Frozen source [1eb1a02](https://github.com/mahitss/Cure_Winter/commit/1eb1a0286ebf1db8c930bd289b92207242db44af) · [v2.0.0 release and 214/214 local test results](https://github.com/mahitss/Cure_Winter/releases/tag/v2.0.0).
- Hosted CI [#52244622977](https://github.com/mahitss/Cure_Winter/actions/runs/52244622977) · quality succeeded on main. Playwright ran separately.
- Vercel production deployment **dpl_A6djhPj2Xp1fdcqa3u3chuSPd8fN** · READY · [live app](https://frostshield-delta.vercel.app/).
- The nine-image gallery and updated script live on the submission branch. The frozen release includes the original six images.

### Prepare before starting the timer

- [ ] Record the [2:45 walkthrough](https://github.com/mahitss/Cure_Winter/blob/docs/m002-3-v2-submission-pack/docs/DEMO_SCRIPT.md) using only fictional demo data. Hide notifications and personal tabs. Upload the video, wait for processing and copy a judge-accessible playback link.
- [ ] Download the [nine original PNGs](https://github.com/mahitss/Cure_Winter/tree/docs/m002-3-v2-submission-pack/docs/screenshots) in numerical order. Have the Devpost draft, team details and required fields ready.
- [ ] On the Realme C51, use a clean browser profile and wait for the offline-ready indicator. On another screen, open the demo wallet card QR (image 09). Leave extra time for device permissions or upload delays.

### Final pass · 5:00

- [ ] **0:00–1:30 · Realme C51.** Disconnect Wi-Fi and mobile data. Close and reopen the cached site, confirm Overview loads and try a checklist item. Reconnect. Scan the fictional QR, verify the read-only demo, then return to the log. Test Speak entry with a fictional phrase and inspect the draft without saving. If speech is unavailable, verify typed input and describe the limitation honestly.
- [ ] **1:30–2:30 · Gallery.** Lead with 08 (chart), 07 (wizard) and 09 (wallet). Add 01–06 as space allows. Confirm the mobile images are upright, the QR is demo-only and no personal information appears.
- [ ] **2:30–3:30 · Video and links.** Paste the video link. Test playback and all four Try It Out URLs in a signed-out window. Confirm the video runs 2:45 and audio is clear.
- [ ] **3:30–4:30 · Preview.** Check Track A, team attribution, required fields, Built With tags, the safety statement and the gallery order. Remove any internal checklist text from the public story.
- [ ] **4:30–5:00 · Submit.** Click Submit, confirm the entry shows as submitted and save the confirmation and public project URL. Check the organizer's deadline in Devpost before relying on the countdown.
