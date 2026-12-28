# FrostShield · v2.1.0 Devpost demo kit

**CodeTheCure Winter Hackathon · Track A · Patient Experience & Support**
[Open FrostShield](https://frostshield-delta.vercel.app/) · [Source](https://github.com/mahitss/Cure_Winter) · [Release](https://github.com/mahitss/Cure_Winter/releases/tag/v2.1.0) · [Submission sheet](DEVPOST_SUBMISSION.md)

## Devpost abstract

When a family changes shifts during cancer treatment, the next caregiver needs to know what changed, when someone last checked, and what to tell the oncology team. FrostShield brings those answers together on one phone. A 24-hour strip shows when readings were logged and where the record has gaps. A guide explains the chart’s temperature bands, and a bilingual call script puts the latest facts into words. A guided check helps families prepare for a call without adding hypothetical answers to the log. They can also download a wallet card, share a handoff or print a clinic summary. English and Hindi controls and larger text make the record easier to read under pressure. After the first online setup, core tracking works offline. Records stay in the browser until someone chooses to share them. FrostShield provides informational prompts and has no clinical validation. Contact the oncology team for clinical advice.

## Before recording

- Use an isolated browser profile and confirm **Demo Data**. Never reset a personal record for filming. Hide notifications and browser chrome. Use fictional data for every take.
- Start with **Watch (Default)**, English and standard text. Dismiss Quick Start and frame the entire chart. Wait for the offline-ready indicator. Keep the online demo open for the handoff preview.
- Record the phone inserts separately at 390 × 844. Start each on Watch. For the Hindi shot dismiss Quick Start, then choose **हिन्दी** and **A+**. For the shift strip use English and **A**. Record the Nurse Card on desktop.
- Record the offline insert after caching. Disconnect, reopen the same site in the same profile and verify the checklist works. If that fails, show the online checklist and describe offline setup without claiming a live offline demonstration.
- Do not record real messages, contact lists or microphone input. Keep captions clear of the alert and elapsed badge. Hold each result long enough to read.

- For the Nurse Card insert, block clipboard access in the isolated profile before tapping **Copy Call Script**. Expand the read-only text box by its resize handle so the disclaimer fits. If copying succeeds instead, paste into a blank private editor. Never place a call or send a message while recording.

## Shot list · 2 minutes 45 seconds

| Time | Picture and action | Voiceover |
| --- | --- | --- |
| 0:00–0:11 | Open on the Demo Data badge and Cycle Day 8. | “It’s two in the morning. You’re taking over care for someone in cancer treatment. What changed, and what would you say on the phone?” |
| 0:11–0:28 | Phone insert. Scroll to **24-hour shift**. Point to the four counts, then the dashed gap. | “Three readings were logged in the past day. I can see how they fall across morning, afternoon, evening and night. The dashed stretch marks more than eight hours without a recorded temperature.” |
| 0:28–0:42 | Focus the last two chart points. Hold on the Watch band and **+0.8°F vs previous**. | “The temperature rose from 98.9 to 99.7 degrees Fahrenheit. The chart puts that change in context. The latest reading falls in the amber Watch band.” |
| 0:42–0:58 | Open **Why these thresholds?**. Hold on Urgent, then the lower bands and CDC link. Press Escape. | “The guide explains why the app flags 100.4 degrees Fahrenheit during chemotherapy. It also explains why symptoms matter even at lower temperatures. Watch is an early prompt in FrostShield.” |
| 0:58–1:15 | Tap **Not sure? Run quick check**. Select **≥100.4°F**, **Chills**, **Continue**, **Unsure**. Show the action card, then close it. | “Suppose the next check is higher. I select the range, chills and what I know about chemotherapy timing. The urgent prompt appears immediately. These answers stay separate from the saved reading.” |
| 1:15–1:37 | Return to Watch. Select **Show Nurse Card** and **Copy Call Script**. Use the prepared clipboard fallback take. Highlight the time, change and closing question. | “Back on the saved record, here’s what I can say. It’s day eight of this treatment cycle. The last temperature was 99.7, up eight tenths. We recorded fatigue and cold sensitivity. What should we do next? If copying is blocked, I can still read the script aloud.” |
| 1:37–1:50 | Show Hindi and A+ on mobile. Cut to the log, point to voice input, choose a starter and **Rested**. Leave without saving. | “Another caregiver can switch to Hindi and larger text. We can type, speak where supported, or choose a starter and review it before saving.” |
| 1:50–2:07 | Expand **Emergency wallet card** in Clinic Summary. Enable only the fictional QR. Download the 1080 × 680 PNG and cut to the scanned handoff. | “I can download a wallet card. The phone and QR are optional. Scanning this demo code opens a read-only shift summary. Anyone with the QR can read the encrypted snapshot, so share it carefully.” |
| 2:07–2:19 | Show the prepared offline checklist take. Mark one winter task complete. | “After the first online setup, we can still record checks and track winter preparations when the connection drops.” |
| 2:19–2:34 | Open Clinic Summary. Select **72 Hours**. Show a saved question and print preview. | “For the next appointment, we can print three days of readings alongside our questions. Changing the print range leaves the current alert’s 24-hour window alone.” |
| 2:34–2:45 | Hold on the live URL and disclaimer. Leave three seconds of silence. | “FrostShield helps families prepare for a conversation. It cannot diagnose illness. Contact your oncology team for clinical advice.” |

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

## Judge Q&A

**What goes into the phone script?** It draws on saved readings, recent symptoms and recognized care-action labels. It leaves out patient names and private free text. It can include the configured oncology number. The wizard labels unsaved selections separately. Review the script before sharing it.

**Where is the record stored?** The browser stores the record in unencrypted local storage. There is no patient account or central patient database. Other people using the same browser profile may see it. Clearing site data can erase it. Keep exported backups private.

**Can a QR be forwarded or revoked?** Anyone with the full link can read the snapshot. AES-256-GCM encryption and QR generation run locally. The key and ciphertext travel together in the URL fragment, which browsers omit from the HTTP request. The link cannot be revoked. Check the sender, timestamp, questions and shift note before relying on or forwarding it.

**What works without a connection?** After the first successful cache, logging, local rules, the checklist and summary work offline while the browser retains site data. A new device needs the app shell. Weather needs a network connection. Speech recognition may use the browser provider’s servers. Typed entry remains available.

**Is a Normal result an all-clear?** No. It only means the configured rules did not fire in the last 24 hours. The tool has no clinical validation. The patient’s care plan and oncology team remain the sources of clinical advice. Weather and elapsed-time reminders do not change triage.

**What does ₹0 cover?** The hackathon build uses Next.js, TypeScript, browser storage, Web Crypto, a service worker and Vercel Hobby. Optional weather uses keyless Open-Meteo with user-selected coordinates. There is no paid model, messaging gateway or hosted patient database. Free-tier limits and service terms still apply.

**What did you verify?** The released commit passed [223/223 local tests](https://github.com/mahitss/Cure_Winter/releases/tag/v2.1.0) across 133 Vitest and 90 Playwright cases. Hosted CI separately checked installation, lint, types, unit tests and build. Chromium mobile emulation does not establish physical-device or clinical performance.
