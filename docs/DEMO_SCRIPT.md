# FrostShield · Devpost demo kit

**CodeTheCure Winter Hackathon · Track A · Patient Experience & Support**
[Open FrostShield](https://frostshield-delta.vercel.app/) · [Source](https://github.com/mahitss/Cure_Winter) · [Release evidence](RELEASE_REPORT.md)

## Devpost abstract

When a family changes shifts during cancer treatment, the next caregiver needs to know what changed, when someone last checked, and what to tell the oncology team. FrostShield brings those answers together on one phone. Caregivers can log a temperature, review a trend, track winter preparations and turn the same record into a short family update, a nurse card or a printable clinic summary. English and Hindi controls and larger text make the record easier to read under pressure. After the first online setup, core tracking works offline. Records stay in the browser until someone chooses to share them. FrostShield provides informational prompts and has no clinical validation. Contact the oncology team for clinical advice.

## Before recording

- Use an isolated browser profile and confirm **Demo Data**. Never reset a personal record for filming. Hide notifications and browser chrome. Use fictional data for every take.
- Start with **Watch (Default)**, English and standard text. Leave Quick Start visible. Wait for the offline-ready indicator. Keep the online demo open for the handoff preview.
- Record the phone inserts separately at 390 × 844. Start each on Watch. For the Hindi shot dismiss Quick Start, then choose **हिन्दी** and **A+**. For the nurse shot use English and **A**.
- Record the offline insert after caching. Disconnect, reopen the same site in the same profile and verify the checklist works. If that fails, show the online checklist and describe offline setup without claiming a live offline demonstration.
- Do not record real messages, contact lists or microphone input. Keep captions clear of the alert and elapsed badge. Hold each result long enough to read.

## Shot list · 2 minutes 45 seconds

| Time | Picture and action | Voiceover |
| --- | --- | --- |
| 0:00–0:13 | Open on Watch. Slowly move from the Demo Data badge to Cycle Day 8. | “It’s a winter evening. You’re taking over care for a relative during cancer treatment. When was the last temperature check? What should you tell the next person?” |
| 0:13–0:30 | Frame 99.7°F and the elapsed badge. Focus the latest chart point and hold on the Watch guidance. | “FrostShield puts the last reading next to its age. Here, the family checked an hour ago. The trend shows three readings, and Watch prompts the caregiver to review the changes with the oncology team.” |
| 0:30–0:48 | Open Symptom & Fever Log. Point to the mic, tap **100.8°F + chills**, then **Rested**. Hold on the draft and unchanged history. Leave without saving. | “You can type, use voice where supported, or tap a starter. I’ll choose chills and add what happened next. The temperature, symptoms and note are editable. Nothing enters the record until I press Add Entry.” |
| 0:48–1:06 | Return to Overview. Select **Urgent Spike**. Hold on 101.6°F, the Urgent headline and Sustained elevation. | “Now I’ll switch to a fictional spike. The alert changes to Urgent and displays the next action. The chart separately flags three elevated readings in a row. These are rule-based prompts. FrostShield cannot diagnose an illness.” |
| 1:06–1:22 | Cut to the Watch phone insert. Show Hindi with A+, then the English Nurse / ER Card. Pan to the disclaimer. | “A family member can switch to Hindi and larger text. At the desk, one tap brings up the nurse card with the alert, cycle day, latest temperature, time and recent symptoms.” |
| 1:22–1:40 | Back on desktop, select **Watch (Default)**. Click **Copy Family Update**. Paste into an empty private text editor and highlight the disclaimer. Do not send. | “For a family update, I can copy a shorter message. It leaves out names, phone numbers, saved questions and private notes. It still contains health information, so I check the recipient before sharing.” |
| 1:40–2:00 | Select **Urgent Spike** and **Preview Handoff**. Show the read-only banner, scroll to the QR, then cut to the demo snapshot in a second browser profile. | “For a shift change, the browser encrypts a snapshot and draws this QR locally. The next caregiver can open it without replacing their records. The link carries the key, so anyone with the code can read this copy.” |
| 2:00–2:16 | Show the prepared offline checklist take. Check **Pack gloves and a scarf** if unchecked, or choose **Check the air filter**. Return to the online take. | “With the app cached, the family can keep tracking offline. This checklist keeps winter preparations in one place. Each new day starts with unchecked tasks and a summary of the previous recorded day.” |
| 2:16–2:34 | Open Clinic Summary. Select **72 Hours**, add “What should we record before the next visit?” and open print preview. Zoom to the range and questions. | “For the appointment, I can choose three days, a week or the full history. The chart and table follow that choice. The current alert still uses 24 hours. Our question goes straight onto the printout.” |
| 2:34–2:45 | End on the brand, live URL and informational disclaimer. Keep the final frame still for three seconds. | “FrostShield helps families carry the same facts from home to the clinic. For clinical advice, contact your oncology team.” |

The ten shots total **165 seconds**. The spike uses the seeded scenario. The separate **Simulate Alert** drawer never saves a reading. The seeded history fits within 72 hours, so expanding the range can leave the same rows visible.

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

## Judge Q&A

**Where is the record stored?** The browser stores the record in unencrypted local storage. There is no patient account or central patient database. Other people using the same browser profile may see it. Clearing site data can erase it. Keep exported backups private.

**Can a QR be forwarded or revoked?** Anyone with the full link can read the snapshot. AES-256-GCM encryption and QR generation run locally. The key and ciphertext travel together in the URL fragment, which browsers omit from the HTTP request. The link cannot be revoked. Check the sender, timestamp, questions and shift note before relying on or forwarding it.

**What works without a connection?** After the first successful cache, logging, local rules, the checklist and summary work offline while the browser retains site data. A new device needs the app shell. Weather needs a network connection. Speech recognition may use the browser provider’s servers. Typed entry remains available.

**Is a Normal result an all-clear?** No. It only means the configured rules did not fire in the last 24 hours. The tool has no clinical validation. The patient’s care plan and oncology team remain the sources of clinical advice. Weather and elapsed-time reminders do not change triage.

**What does ₹0 cover?** The hackathon build uses Next.js, TypeScript, browser storage, Web Crypto, a service worker and Vercel Hobby. Optional weather uses keyless Open-Meteo with user-selected coordinates. There is no paid model, messaging gateway or hosted patient database. Free-tier limits and service terms still apply.

**What did you verify?** The released commit passed 125 Vitest and 82 Playwright cases locally. Hosted CI separately checked installation, lint, types, unit tests and build. Chromium mobile emulation does not establish physical-device or clinical performance.
