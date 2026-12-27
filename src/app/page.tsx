import { LanguageProvider, Disclaimer } from "../components/layout/Language";
import { Info, Shield, Snowflake } from "lucide-react";
import Entry from "../components/layout/Entry";
import OfflineStatus from "../components/layout/OfflineStatus";

export default function Home() {
  return (
    <LanguageProvider>
      <Entry brand={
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
        <aside><Info size={17} /><Disclaimer/></aside>
      </footer>
    </LanguageProvider>
  );
}
