import { CalendarPlus } from "lucide-react";
import { remindersCalendar } from "../../lib/calendar";
import { useLanguage } from "../layout/Language";
import { downloadFile } from "./download";

export default function Reminders({ date }: { date?: string }) {
  const { t } = useLanguage();
  return <button className="link reminders" title={t.schedule} onClick={() => {
    downloadFile(new Blob([remindersCalendar(date)], { type: "text/calendar;charset=utf-8" }), "reminders");
  }}><CalendarPlus/>{t.reminders}</button>;
}
