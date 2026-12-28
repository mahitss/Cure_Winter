# FrostShield · v2.2.0 Devpost demo kit

**CodeTheCure Winter Hackathon · Track A · Patient Experience & Support**
[Open FrostShield](https://frostshield-delta.vercel.app/) · [Source](https://github.com/mahitss/Cure_Winter) · [Release](https://github.com/mahitss/Cure_Winter/releases/tag/v2.2.0) · [Submission sheet](DEVPOST_SUBMISSION.md)

## Devpost abstract

When a family changes shifts during cancer treatment, the next caregiver needs to know what changed, when someone last checked, and what to tell the oncology team. FrostShield brings those answers together on one phone. Families can switch display units, keep an ER bag ready and print a blank log before the phone battery runs out. A 24-hour strip shows when readings were logged and where the record has gaps. A guide explains the chart’s temperature bands, and a bilingual call script puts the latest facts into words. A guided check helps families prepare for a call without adding hypothetical answers to the log. They can also download a wallet card, share a handoff or print a clinic summary. English and Hindi controls and larger text make the record easier to read under pressure. After the first online setup, core tracking works offline. Records stay in the browser until someone chooses to share them. FrostShield provides informational prompts and has no clinical validation. Contact the oncology team for clinical advice.

## Before recording

- Use an isolated browser profile and confirm **Demo Data**. Never reset a personal record for filming. Hide notifications and browser chrome. Use fictional data for every take.
- Start with **Watch (Default)**, English and standard text. Dismiss Quick Start and frame the entire chart. Wait for the offline-ready indicator. Keep the online demo open for the handoff preview.
- Record the phone inserts separately at 390 × 844. Start each on Watch. For the Hindi shot dismiss Quick Start, then choose **हिन्दी** and **A+**. For the shift strip use English and **A**. Record the Nurse Card on desktop.
- Record the offline insert after caching. Disconnect, reopen the same site in the same profile and verify the checklist works. If that fails, show the online checklist and describe offline setup without claiming a live offline demonstration.
- Do not record real messages, contact lists or microphone input. Keep captions clear of the alert and elapsed badge. Hold each result long enough to read.

- For the Nurse Card insert, block clipboard access in the isolated profile before tapping **Copy Call Script**. Expand the read-only text box by its resize handle so the disclaimer fits. If copying succeeds instead, paste into a blank private editor. Never place a call or send a message while recording.

- Start on °F. Use the header toggle for display changes. Leave the Care Profile entry preference alone. For the mobile checklist take, tick the contact, medication list and mask items. Prepare a one-page preview from **Clinic Summary → Print Blank Log Sheet** with °C selected.

## Shot list · 2 minutes 45 seconds

| Time | Picture and action | Voiceover |
| --- | --- | --- |
| 0:00–0:11 | Open on Demo Data, Cycle Day 8 and the elapsed badge. | “It’s two in the morning. You’re taking over care for a relative during cancer treatment. What changed since the last check?” |
| 0:11–0:28 | Frame the Watch alert and chart together. Switch **°F** to **°C**. Pause on 37.6°C and +0.4°C. | “The last reading was 99.7 degrees Fahrenheit. Our thermometer uses Celsius, so I’ll switch the display. Now I see 37.6, up four tenths from the previous check. The saved readings stay intact.” |
| 0:28–0:40 | Scroll to the shift strip. Point to the four counts and the dashed interval. | “The shift strip shows when the family took readings. This dashed section means more than eight hours passed without a recorded temperature.” |
| 0:40–0:52 | Open **Why these thresholds?**. Show the three bands, then press Escape. | “The guide explains the temperature bands and why symptoms matter even at a lower reading. The family’s care plan comes first.” |
| 0:52–1:09 | Run a quick check. Choose **≥38.0°C**, **Chills**, **Continue**, then **Unsure**. Hold on the action card. | “Suppose we see a higher reading. The urgent prompt appears immediately. I select chills and say I’m unsure about chemotherapy timing. The card keeps these answers separate from the saved record.” |
| 1:09–1:26 | Close the check. Open **Show Nurse Card** and **Copy Call Script**. Use the prepared fallback take in Celsius. | “If I’m struggling to find the words, the call script gives me the cycle day, latest temperature, time and recent symptoms. I can read it aloud even when copying is blocked.” |
| 1:26–1:42 | Mobile insert. Open **Winter Safety Checklist → ER Go-Bag**. Tick three items. Show the separate daily and bag counts. | “We can pack ahead of time. Here’s the team contact, medication list and sanitizer. The bag stays checked when daily tasks reset. Getting help always comes first.” |
| 1:42–1:55 | Cut to Hindi with A+. Show the log, voice control, a starter and **Rested**. Leave the draft unsaved. | “My family can switch to Hindi and larger text. We can type or speak where supported, then review the draft before saving.” |
| 1:55–2:10 | Show the cached checklist take. Cut to Clinic Summary and a demo wallet card with its optional QR. | “Once cached, the app works through a connection loss. For a shift change, this optional QR opens a read-only snapshot. Anyone who sees the code can read it.” |
| 2:10–2:34 | In Clinic Summary show the 72-hour history, then choose **Print Blank Log Sheet**. Hold on the A4 preview. Trace a row from date to notes. | “What if the phone runs out of power? Before we leave home, I can print a blank sheet. The cycle day and fever threshold are at the top. There’s space for twelve checks, including the unit, symptoms and what we did. The family can bring that page to the clinic.” |
| 2:34–2:45 | Hold the brand, URL and disclaimer. Leave three seconds of silence. | “FrostShield helps families prepare for a conversation. It cannot diagnose illness. Contact your oncology team for clinical advice.” |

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
| [10 · Shift strip](screenshots/10-shift-strip-mobile.png) | The mobile Overview shows three readings, four time-of-day counts and a dashed gap longer than eight hours. |
| [11 · Call script](screenshots/11-call-script-desktop.png) | With clipboard access blocked, the Nurse Card displays the complete selectable phone script for the sample record. |
| [12 · Threshold guide](screenshots/12-threshold-guide-desktop.png) | The reference dialog explains three temperature bands, symptom context and the limits of the app. |
| [13 · Celsius Overview](screenshots/13-celsius-overview-desktop.png) | The Watch alert and chart show 37.6°C, up 0.4°C from the previous reading. The profile retains its Fahrenheit entry preference. |
| [14 · ER Go-Bag](screenshots/14-er-gobag-mobile.png) | Three of six bag items are ready, tracked separately from the daily checklist. |
| [15 · Blank log](screenshots/15-blank-log-preview.png) | One A4 page has twelve rows for handwritten observations and both temperature units at the top. |

## Judge Q&A

**What happens when the battery dies?** Print the blank log in advance. Paper entries stay on paper unless a caregiver enters them manually. The display unit and bag selections are separate browser preferences outside the clinical backup.

**What goes into the phone script?** It draws on saved readings, recent symptoms and recognized care-action labels. It leaves out patient names and private free text. It can include the configured oncology number. The wizard labels unsaved selections separately. Review the script before sharing it.

**Where is the record stored?** The browser stores the record in unencrypted local storage. There is no patient account or central patient database. Other people using the same browser profile may see it. Clearing site data can erase it. Keep exported backups private.

**Can a QR be forwarded or revoked?** Anyone with the full link can read the snapshot. AES-256-GCM encryption and QR generation run locally. The key and ciphertext travel together in the URL fragment, which browsers omit from the HTTP request. The link cannot be revoked. Check the sender, timestamp, questions and shift note before relying on or forwarding it.

**What works without a connection?** After the first successful cache, logging, local rules, the checklist and summary work offline while the browser retains site data. A new device needs the app shell. Weather needs a network connection. Speech recognition may use the browser provider’s servers. Typed entry remains available.

**Is a Normal result an all-clear?** No. It only means the configured rules did not fire in the last 24 hours. The tool has no clinical validation. The patient’s care plan and oncology team remain the sources of clinical advice. Weather and elapsed-time reminders do not change triage.

**What does ₹0 cover?** The hackathon build uses Next.js, TypeScript, browser storage, Web Crypto, a service worker and Vercel Hobby. Optional weather uses keyless Open-Meteo with user-selected coordinates. There is no paid model, messaging gateway or hosted patient database. Free-tier limits and service terms still apply.

**What did you verify?** The released commit passed [232/232 local tests](https://github.com/mahitss/Cure_Winter/releases/tag/v2.2.0) across 136 Vitest and 96 Playwright cases. Hosted CI separately checked installation, lint, types, unit tests and build. Chromium mobile emulation does not establish physical-device or clinical performance.
