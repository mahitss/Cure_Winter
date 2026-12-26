import { useState } from "react";
import { Pencil } from "lucide-react";
import { CareProfileSchema } from "../../lib/schemas";
import type { Care } from "../ui/care";

export default function Profile({ state: { profile, seeded }, update }: Care) {
  const [editing, edit] = useState(false);
  const [error, setError] = useState("");
  if (!editing) return <>
    <button className="link edit" onClick={() => edit(true)}><Pencil/>Edit</button>
    <dl>
      <dt>First name</dt><dd>{profile.patientFirstName || "Anonymous"}</dd>
      <dt>Cycle day</dt><dd>{profile.cycleDay ?? "—"}</dd>
      <dt>Oncology team</dt><dd>{profile.oncologyTeamPhone || "Not set"}</dd>
      <dt>Temperature unit</dt><dd>°{profile.tempUnitPreference}</dd>
    </dl>
  </>;
  return <form className="pad" onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = CareProfileSchema.safeParse({
      patientFirstName: data.get("name") || undefined,
      oncologyTeamPhone: data.get("phone") || undefined,
      tempUnitPreference: data.get("unit"),
      cycleDay: data.get("day") ? Number(data.get("day")) : undefined,
      updatedAt: new Date().toISOString(),
    });
    if (!parsed.success) return setError("Use a positive whole number for cycle day.");
    update({ profile: parsed.data });
    edit(false);
  }}>
    {seeded && <p>Demo only. Use Clear Data before entering personal details.</p>}
    <label>First name<input name="name" defaultValue={profile.patientFirstName} maxLength={60}/></label>
    <label>Cycle day<input name="day" type="number" step="any" defaultValue={profile.cycleDay}/></label>
    <label>Oncology team phone<input name="phone" type="tel" defaultValue={profile.oncologyTeamPhone} maxLength={40}/></label>
    <label>Temperature unit<select name="unit" defaultValue={profile.tempUnitPreference}>
      <option value="F">°F</option><option value="C">°C</option>
    </select></label>
    {error && <p role="alert">{error}</p>}
    <div className="actions"><button className="primary">Save profile</button>
      <button type="button" onClick={() => { edit(false); setError(""); }}>Cancel</button></div>
  </form>;
}
