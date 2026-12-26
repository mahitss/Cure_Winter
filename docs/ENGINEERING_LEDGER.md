# FrostShield engineering ledger

## M001.1 · 2026-12-26 · PENDING REVIEW

**Scope.** Initialize the root workspace, landing shell, component boundaries, library stubs and verification harness. The workspace began empty without a Git repository. A preliminary discovery draft was withdrawn when the owner supplied the FrostShield brief. No user files were replaced.

**Stack decision.** Use Next.js App Router with a static server-rendered page, strict TypeScript, Tailwind CSS, system fonts and Lucide icons. Keep runtime data services out of the ₹0 baseline. Zod is reserved for M001.2. Use ESLint and a Vitest server-render smoke test to check the shell without a browser dependency.

**Local reproduction.** Baseline environment is Windows, Node 24.11.0, npm 11.6.1 and Git 2.52.0. Run `npm ci` then `npm run dev`. For release checks run `npm run lint`, `npx tsc --noEmit`, `npm test` and `npm run build`. Use `npm start` after building to serve locally.

**Traceability.** See [product requirements](PRD.md). The shell lives in src/app, tests/home.test.tsx checks its copy, src/components reserves layout, UI and feature folders, and src/lib reserves schema, storage and triage modules. No clinical rules, persistent records, API routes or database migrations exist.

**Verification.** Lint, strict typecheck, Vitest (1/1) and production build each exited 0. The static home HTML contains the identity, description and disclaimer. npm reported zero known vulnerabilities. Git ignore checks covered environment files, dependencies and generated output.

**Maintenance.** npm flagged ESLint 9.39.5 as unsupported. The installed React, JSX accessibility and import plugins declare peer support through ESLint 9. Revisit the lint stack when compatible upgrades are available.

**Review boundary.** No remote, push or deployment. Browser layout and accessibility are UNVERIFIED. Offline reopening, local data validation and the four product screens remain future work. Review M001.2 data contracts and privacy behavior before implementing persistence.
