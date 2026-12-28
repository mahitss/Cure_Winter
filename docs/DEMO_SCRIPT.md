# FrostShield · v2.0.0 Devpost demo kit

**CodeTheCure Winter Hackathon · Track A · Patient Experience & Support**
[Open FrostShield](https://frostshield-delta.vercel.app/) · [Source](https://github.com/mahitss/Cure_Winter) · [Release](https://github.com/mahitss/Cure_Winter/releases/tag/v2.0.0) · [Submission sheet](DEVPOST_SUBMISSION.md)

## Devpost abstract

When a family changes shifts during cancer treatment, the next caregiver needs to know what changed, when someone last checked, and what to tell the oncology team. FrostShield brings those answers together on one phone. A three-zone chart shows how much the temperature changed. A guided check helps families prepare for a call without adding hypothetical answers to the log. They can also download a wallet card, share a handoff or print a clinic summary. English and Hindi controls and larger text make the record easier to read under pressure. After the first online setup, core tracking works offline. Records stay in the browser until someone chooses to share them. FrostShield provides informational prompts and has no clinical validation. Contact the oncology team for clinical advice.

## Before recording

- Use an isolated browser profile and confirm **Demo Data**. Never reset a personal record for filming. Hide notifications and browser chrome. Use fictional data for every take.
- Start with **Watch (Default)**, English and standard text. Dismiss Quick Start and frame the entire chart. Wait for the offline-ready indicator. Keep the online demo open for the handoff preview.
- Record the phone inserts separately at 390 × 844. Start each on Watch. For the Hindi shot dismiss Quick Start, then choose **हिन्दी** and **A+**. For the nurse shot use English and **A**.
- Record the offline insert after caching. Disconnect, reopen the same site in the same profile and verify the checklist works. If that fails, show the online checklist and describe offline setup without claiming a live offline demonstration.
- Do not record real messages, contact lists or microphone input. Keep captions clear of the alert and elapsed badge. Hold each result long enough to read.

## Shot list · 2 minutes 45 seconds

| Time | Picture and action | Voiceover |
| --- | --- | --- |
| 0:00–0:12 | Start on Watch. Hold on Demo Data, Cycle Day 8 and the elapsed badge. | “You’re taking over care on a winter evening. When was the last temperature check? What changed? And what should you have ready if you call?” |
| 0:12–0:30 | Frame the shaded chart. Focus the middle point, then the last. Hold on **+0.8°F vs previous**. | “Here’s the family’s record. Three bands mark Normal, Watch and Urgent. The last two readings went from 98.9 to 99.7 degrees Fahrenheit. That’s a rise of eight tenths between checks. The latest point is in Watch.” |
| 0:30–0:46 | Phone insert. Tap **Not sure? Run quick check**, then **≥100.4°F**, **Chills**, **Continue** and **Unsure**. Pause on the immediate Urgent prompt. | “Suppose we’ve just seen a higher temperature. I choose the range, select chills and say I’m unsure when chemotherapy last happened. The urgent prompt appears as soon as I choose that temperature.” |
| 0:46–1:02 | Hold on **Have ready when calling**. Point out the logged timestamp and separate selected range. Close and show the unchanged 99.7°F. | “The action card puts the last saved reading, cycle day and symptoms together for the call. It considers the past day too. Closing the check leaves the original record intact.” |
| 1:02–1:17 | Open Symptom & Fever Log. Point to the microphone. Tap **100.8°F + chills**, then **Rested**. Leave without saving. | “To record a real check, type, speak where supported, or use a starter. I can add a note and review the draft before saving anything.” |
| 1:17–1:32 | Cut to Hindi with A+. Switch to English and open **Show Nurse Card**. Hold on the alert and timestamp. | “The next caregiver prefers Hindi and larger text. At the clinic, the nurse can see the alert, cycle day and time of the last reading on one screen.” |
| 1:32–1:52 | From the Nurse Card, expand **Emergency wallet card**. Show the default settings. Enable the QR for this fictional record only. Choose **Download PNG** and show the image full frame. | “I can save a 1080 by 680 wallet card to the phone. It shows the fever threshold and cycle day. The phone number and QR are optional. For this demo, I’ll include just the QR.” |
| 1:52–2:08 | Scan the fictional card with a second device. Cut to the read-only handoff. Use a prerecorded demo take if needed. | “Scanning opens a read-only copy of the last day’s readings and symptoms. The browser encrypts it, but the QR carries the key. Anyone who sees it can read that snapshot.” |
| 2:08–2:20 | Show the cached checklist take. Mark one winter preparation complete. | “Once the app is cached, we can keep logging and checking off winter preparations even when the connection drops.” |
| 2:20–2:34 | In Clinic Summary select **72 Hours**. Show a saved question and the print preview. | “For the visit, I’ll print three days of readings with our question. The range changes what we print. The alert still considers the last 24 hours.” |
| 2:34–2:45 | Hold on the live URL, brand and disclaimer. Leave three seconds of silence. | “FrostShield helps families prepare for a conversation. It cannot diagnose illness. Contact your oncology team for clinical advice.” |

**Total · 165 seconds.** The delta compares consecutive readings. Do not narrate it as degrees per hour. Chemo timing provides context for the call and does not change the alert rules.

## Devpost gallery

Use the original PNGs. Suggested captions double as alt text.

| Image | Caption |
| --- | --- |
| [01 · Overview](screenshots/01-overview-desktop.png) | Watch, Quick Start and the temperature trend show a 99.7°F reading from an hour ago. |
| [02 · Urgent Spike](screenshots/02-urgent-simulator-desktop.png) | A fictional 101.6°F spike triggers Urgent and the chart marks sustained elevation. |
| [03 · Quick Log](screenshots/03-quick-log-voice-desktop.png) | A draft for chills shows the voice control, starter chips and a Rested note before saving. |
| [04 · Handoff](screenshots/04-encrypted-qr-handoff-desktop.png) | The preview displays an encrypted link and a locally rendered QR for fictional data only. |
| [05 · Hindi](screenshots/05-mobile-hindi-a-plus.png) | Larger Hindi controls and Watch guidance on a phone. |
| [06 · Nurse card](screenshots/06-nurse-card-mobile.png) | The full-screen card shows the time, symptoms and cycle day together with a disclaimer. |
| [07 · Guided check](screenshots/07-triage-wizard-mobile.png) | The Urgent action card separates the selected temperature range from the last saved 99.7°F reading. |
| [08 · Chart zones](screenshots/08-chart-zones-desktop.png) | Three shaded bands frame a rise of 0.8°F between the two latest checks. |
| [09 · Wallet card](screenshots/09-wallet-card-preview.png) | A 1080 × 680 emergency card includes a scannable fictional handoff and omits the phone number. |

## Judge Q&A

**Where is the record stored?** The browser stores the record in unencrypted local storage. There is no patient account or central patient database. Other people using the same browser profile may see it. Clearing site data can erase it. Keep exported backups private.

**Can a QR be forwarded or revoked?** Anyone with the full link can read the snapshot. AES-256-GCM encryption and QR generation run locally. The key and ciphertext travel together in the URL fragment, which browsers omit from the HTTP request. The link cannot be revoked. Check the sender, timestamp, questions and shift note before relying on or forwarding it.

**What works without a connection?** After the first successful cache, logging, local rules, the checklist and summary work offline while the browser retains site data. A new device needs the app shell. Weather needs a network connection. Speech recognition may use the browser provider’s servers. Typed entry remains available.

**Is a Normal result an all-clear?** No. It only means the configured rules did not fire in the last 24 hours. The tool has no clinical validation. The patient’s care plan and oncology team remain the sources of clinical advice. Weather and elapsed-time reminders do not change triage.

**What does ₹0 cover?** The hackathon build uses Next.js, TypeScript, browser storage, Web Crypto, a service worker and Vercel Hobby. Optional weather uses keyless Open-Meteo with user-selected coordinates. There is no paid model, messaging gateway or hosted patient database. Free-tier limits and service terms still apply.

**What did you verify?** The released commit passed [214/214 local tests](https://github.com/mahitss/Cure_Winter/releases/tag/v2.0.0) across 128 Vitest and 86 Playwright cases. Hosted CI separately checked installation, lint, types, unit tests and build. Chromium mobile emulation does not establish physical-device or clinical performance.
