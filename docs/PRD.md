# FrostShield | Product requirements

**CodeTheCure Winter Hackathon · Track A · Patient Experience & Support**

FrostShield is a local-first winter oncology and caregiver safety companion. Patients and caregivers should be able to record observations, prepare for winter and bring a readable record to a clinic visit. The product offers information only. Clinical decisions belong with the oncology team.

Internal freeze is January 4, 2027. The [Devpost deadline](https://codethecure-winter-hackathon.devpost.com/) is January 6, 2027 at 10:30 AM IST.

## Scope and acceptance

M001.1 delivers the landing shell and engineering baseline only. It collects no patient data. The four screens below are planned and UNVERIFIED.

| Screen | User outcome | Future acceptance check |
| --- | --- | --- |
| Overview & Alert Strip | See recent entries and informational prompts | Distinguish no data from recorded data. Show only reviewed prompts and keep the disclaimer visible. |
| Symptom & Fever Log | Record symptoms and a temperature with time and unit | Reject invalid entries, preserve valid ones across reload and surface storage failures. |
| Winter Safety Checklist | Track winter preparations | Toggle and restore items offline without losing unrelated records. |
| Print/PDF Clinic Summary | Take a readable summary to a visit | Compare print preview with stored observations, units and dates. Include the disclaimer and allow cancellation. |

## Boundaries

- ₹0 budget. No external backend, database, paid API or Rust/WASM service. Use synthetic examples for development and demonstrations.
- Offline-first is a product requirement. Verify a cold reopen after initial load with the network disabled before claiming offline support. Static rendering alone does not satisfy this requirement.
- M001.2 will introduce localStorage and Zod validation on read and write. Treat device data as untrusted. Design for blocked storage, quota limits, stale versions, corruption and user-controlled deletion. A shared browser profile can expose records.
- Avoid patient details in logs, URLs and analytics. Explain print and PDF privacy before export. Review safety copy and escalation rules before any alert implementation.

## Definition of Done

For M001.1, verify the prescribed copy and white shell, strict TypeScript, lint, Vitest, production build, ignored artifacts, documentation and local main commit. Owner review follows.

For each future screen, trace the outcome above to tests covering normal, empty, invalid and failure states. Verify keyboard use, contrast, responsive layout, offline behavior, data integrity and privacy. Resolve critical defects, record evidence and limitations, and obtain owner review before release. No deployment is authorized by this baseline.
