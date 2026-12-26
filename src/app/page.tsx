import { Info, Shield, Snowflake } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-6 py-12 text-center">
      <div aria-hidden="true" className="relative grid size-20 place-items-center text-glacier">
        <Shield className="absolute size-full fill-ice" strokeWidth={1.2} />
        <Snowflake className="relative size-9 -translate-y-0.5" strokeWidth={1.7} />
      </div>
      <h1 className="mt-5 text-5xl font-semibold tracking-tight sm:text-6xl">
        FrostShield
      </h1>
      <p className="mt-4 text-lg text-balance text-copy sm:text-xl">
        Local-first winter oncology &amp; caregiver safety companion
      </p>
      <aside className="mt-10 flex max-w-md items-start gap-3 border-t border-hairline pt-6 text-left text-base leading-6 text-copy">
        <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-glacier" />
        <p>
          <strong>Informational only</strong> — not a medical diagnosis; contact your oncology team for clinical advice
        </p>
      </aside>
    </main>
  );
}
