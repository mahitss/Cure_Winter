import { Info, Shield, Snowflake } from "lucide-react";
import Companion from "../components/layout/Companion";
import OfflineStatus from "../components/layout/OfflineStatus";

export default function Home() {
  return (
    <>
      <Companion brand={
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <Shield size={46} fill="currentColor" strokeWidth={1.5} />
            <Snowflake size={23} color="white" />
          </span>
          <div>
            <h1>FrostShield</h1>
            <p>Winter Oncology &amp; Caregiver Companion</p>
            <span className="sr-only">Local-first winter oncology &amp; caregiver safety companion</span>
          </div>
        </div>
      } />
      <footer className="wrap">
        <OfflineStatus/>
        <aside><Info size={17} /><span>Informational only — not a medical diagnosis; contact your oncology team for clinical advice</span></aside>
      </footer>
    </>
  );
}
