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
      <dt>{t.firstName}</dt><dd>{profile.patientFirstName || t.anonymous}</dd>
      <dt>{t.cycleDay}</dt><dd>{profile.cycleDay ?? "—"}</dd>
      <dt>{t.visit}</dt><dd>{visit ?? t.unset}</dd>
      <dt>{t.team}</dt><dd>{profile.oncologyTeamPhone || t.unset}</dd>
      <dt>{t.unit}</dt><dd>°{profile.tempUnitPreference}</dd>
    </dl>
    <div className="calendarExport"><Reminders date={profile.nextVisitDate}/><small>{t.schedule}</small></div>
  </>;
  if (personal) return <div className="pad">
    <p>{t.startPrompt}</p>
    {error && <p role="alert">{error}</p>}
    <div className="actions">
      <button onClick={() => { setPersonal(undefined); edit(false); setError(""); }}>{t.cancel}</button>
      <button className="primary" onClick={() => {
        const fresh = createSeededState();
        const saved = restore({
          ...fresh, profile: personal, seeded: false, logs: [],
          checklist: fresh.checklist.map(item => ({ ...item, checked: false })),
        });
        if (!saved) setError(t.profileError);
      }}>{t.startRecord}</button>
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
      ? t.visitError : t.dayError);
    const phone = parsed.data.oncologyTeamPhone;
    if (phone && !/^\+?\d+$/.test(phone.replace(/[\s().-]/g, ""))) {
      return setError(t.phoneError);
    }
    if (seeded && (parsed.data.patientFirstName || phone)) {
      setError("");
      return setPersonal(parsed.data);
    }
    update({ profile: parsed.data });
    edit(false);
  }}>
    {seeded && <p>{t.personal}</p>}
    <label>{t.firstName}<input name="name" defaultValue={profile.patientFirstName} maxLength={60}/></label>
    <label>{t.cycleDay}<input name="day" type="number" step="any" defaultValue={profile.cycleDay}/></label>
    <label>{t.visitOptional}<input name="visit" type="date" defaultValue={profile.nextVisitDate}/></label>
    <label>{t.phone}<input name="phone" type="tel" defaultValue={profile.oncologyTeamPhone} maxLength={40}/></label>
    <label>{t.unit}<select name="unit" defaultValue={profile.tempUnitPreference}>
      <option value="F">°F</option><option value="C">°C</option>
    </select></label>
    {error && <p role="alert">{error}</p>}
    <div className="actions"><button className="primary">{t.save}</button>
      <button type="button" onClick={() => { edit(false); setError(""); }}>{t.cancel}</button></div>
  </form>;
}
