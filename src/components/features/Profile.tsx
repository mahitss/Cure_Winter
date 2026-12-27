import { useLanguage } from "../layout/Language";
import { useState } from "react";
import Reminders from "../ui/Reminders";
import { Pencil } from "lucide-react";
import { CareProfileSchema, type CareProfile } from "../../lib/schemas";
import { createSeededState } from "../../lib/storage";
import type { Care } from "../ui/care";

export default function Profile({ state: { profile, seeded }, update, restore, visit }: Care & {
  visit?: string;
  restore: (record: Care["state"]) => boolean;
}) {
  const { t } = useLanguage();
  const [personal, setPersonal] = useState<CareProfile>();
  const [editing, edit] = useState(false);
  const [error, setError] = useState("");
  if (!editing) return <>
    <button className="link edit" onClick={() => edit(true)}><Pencil/>{t.edit}</button>
    <dl>
      <dt>First name</dt><dd>{profile.patientFirstName || "Anonymous"}</dd>
      <dt>Cycle day</dt><dd>{profile.cycleDay ?? "—"}</dd>
      <dt>{t.visit}</dt><dd>{visit ?? "Not set"}</dd>
      <dt>Oncology team</dt><dd>{profile.oncologyTeamPhone || "Not set"}</dd>
      <dt>Temperature unit</dt><dd>°{profile.tempUnitPreference}</dd>
    </dl>
    <div className="calendarExport"><Reminders date={profile.nextVisitDate}/><small>{t.schedule}</small></div>
  </>;
  if (personal) return <div className="pad">
    <p>Start a personal profile? This removes demo entries and questions and resets the checklist.</p>
    {error && <p role="alert">{error}</p>}
    <div className="actions">
      <button onClick={() => { setPersonal(undefined); edit(false); setError(""); }}>{t.cancel}</button>
      <button className="primary" onClick={() => {
        const fresh = createSeededState();
        const saved = restore({
          ...fresh, profile: personal, seeded: false, logs: [],
          checklist: fresh.checklist.map(item => ({ ...item, checked: false })),
        });
        if (!saved) setError("Could not save profile. The previous record is unchanged.");
      }}>Start personal record</button>
    </div>
  </div>;
  return <form className="pad" onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = CareProfileSchema.safeParse({
      patientFirstName: data.get("name") || undefined,
      nextVisitDate: data.get("visit") || undefined,
      oncologyTeamPhone: data.get("phone") || undefined,
      tempUnitPreference: data.get("unit"),
      cycleDay: data.get("day") ? Number(data.get("day")) : undefined,
      updatedAt: new Date().toISOString(),
    });
    if (!parsed.success) return setError(parsed.error.issues[0].path[0] === "nextVisitDate"
      ? "Enter a valid clinic visit date." : "Use a positive whole number for cycle day.");
    const phone = parsed.data.oncologyTeamPhone;
    if (phone && !/^\+?\d+$/.test(phone.replace(/[\s().-]/g, ""))) {
      return setError("Enter a phone number with digits and an optional leading +.");
    }
    if (seeded && (parsed.data.patientFirstName || phone)) {
      setError("");
      return setPersonal(parsed.data);
    }
    update({ profile: parsed.data });
    edit(false);
  }}>
    {seeded && <p>Adding a name or phone number starts a personal record after confirmation.</p>}
    <label>First name<input name="name" defaultValue={profile.patientFirstName} maxLength={60}/></label>
    <label>Cycle day<input name="day" type="number" step="any" defaultValue={profile.cycleDay}/></label>
    <label>Next Clinic Visit (optional)<input name="visit" type="date" defaultValue={profile.nextVisitDate}/></label>
    <label>Oncology team phone<input name="phone" type="tel" defaultValue={profile.oncologyTeamPhone} maxLength={40}/></label>
    <label>Temperature unit<select name="unit" defaultValue={profile.tempUnitPreference}>
      <option value="F">°F</option><option value="C">°C</option>
    </select></label>
    {error && <p role="alert">{error}</p>}
    <div className="actions"><button className="primary">{t.save}</button>
      <button type="button" onClick={() => { edit(false); setError(""); }}>{t.cancel}</button></div>
  </form>;
}
