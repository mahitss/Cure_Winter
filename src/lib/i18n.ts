export const languageKey = "frostshield_lang_v1";
export type Language = "en" | "hi";

const en = {
  Overview: "Overview", "Symptom & Fever Log": "Symptom & Fever Log",
  "Winter Safety Checklist": "Winter Safety Checklist", "Clinic Summary": "Clinic Summary",
  Log: "Log", Checklist: "Checklist", Summary: "Summary", today: "Today’s Overview",
  demo: "Demo Data", reset: "Reset Demo", clear: "Clear Data", cancel: "Cancel",
  confirmReset: "Confirm Reset Demo", confirmClear: "Confirm Clear Data",
  resetPrompt: "Replace all entries and profile details with demo data? This cannot be undone.",
  clearPrompt: "Erase all saved details and start a blank personal record? This cannot be undone.",
  normal: "Normal", watch: "Watch", urgent: "Urgent",
  normalTitle: "No configured alerts in the last 24h — keep monitoring symptoms and follow your oncology team's instructions.",
  watchTitle: "Review these changes with your oncology team",
  urgentTitle: "Seek urgent medical help now",
  normalAction: "These checks cannot rule out illness. Follow your care plan and contact your oncology team if you feel unwell.",
  watchAction: "Contact your oncology team for advice and follow your care plan.",
  urgentAction: "For trouble breathing, new confusion or bleeding that will not stop, call local emergency services now. Otherwise call your oncology team immediately for urgent evaluation.",
  disclaimer: "Informational only — not a medical diagnosis; contact your oncology team for clinical advice",
  quick: "Quick Start", dismiss: "Dismiss Quick Start", review: "Review alerts & trend",
  before: "Clear demo before real use", install: "Print or install offline",
  log: "Log Temperature/Symptom", print: "Print Clinic Summary", pdf: "Print / Save as PDF",
  copy: "Copy Note for Oncology Team", call: "Call Oncology Team", copied: "Copied",
  mode: "Demo mode", defaultWatch: "Watch (Default)", spike: "Urgent Spike",
  preview: "Preview Handoff", close: "Close preview",
  simulate: "Simulate Alert", simulation: "Simulation only — does not save to logs",
  hypothetical: "Simulated temperature", history: "Include two earlier samples (99.6°F and 99.8°F)",
  sustained: "Sustained elevation", profile: "Care Profile", visit: "Next Clinic Visit",
  reminders: "Export Reminders (.ics)", schedule: "08:00 and 20:00 local time for 14 days from tomorrow, plus any saved clinic date.",
  edit: "Edit", save: "Save profile", add: "Add Entry", parse: "Parse", addItem: "Add Item",
  cycle: "Cycle Day", latest: "Latest Temperature", safety: "Safety Checklist", recent: "Recent Logs",
  current: "Current cycle", last: "Last 24 hours", missing: "No reading", viewAll: "View all",
  entries: "Recent Entries", trend: "Temperature Trend", care: "Care screens",
};

const hi: typeof en = {
  Overview: "अवलोकन", "Symptom & Fever Log": "लक्षण और बुखार का रिकॉर्ड",
  "Winter Safety Checklist": "सर्दियों में सुरक्षा की सूची", "Clinic Summary": "क्लिनिक सारांश",
  Log: "रिकॉर्ड", Checklist: "सुरक्षा सूची", Summary: "सारांश", today: "आज का अवलोकन",
  demo: "डेमो डेटा", reset: "डेमो रीसेट करें", clear: "डेटा मिटाएँ", cancel: "रद्द करें",
  confirmReset: "डेमो रीसेट की पुष्टि करें", confirmClear: "डेटा मिटाने की पुष्टि करें",
  resetPrompt: "सभी रिकॉर्ड और प्रोफ़ाइल की जगह डेमो डेटा भरें? इसे वापस नहीं किया जा सकता।",
  clearPrompt: "सभी सहेजे गए विवरण मिटाकर नया निजी रिकॉर्ड शुरू करें? इसे वापस नहीं किया जा सकता।",
  normal: "सामान्य", watch: "निगरानी", urgent: "तत्काल",
  normalTitle: "पिछले 24 घंटों में तय नियमों के अनुसार कोई चेतावनी नहीं मिली। लक्षणों पर नज़र रखें और अपनी कैंसर देखभाल टीम के निर्देश मानें।",
  watchTitle: "इन बदलावों पर अपनी कैंसर देखभाल टीम से बात करें",
  urgentTitle: "अभी तत्काल चिकित्सा सहायता लें",
  normalAction: "इन जाँचों से बीमारी की संभावना खारिज नहीं होती। अपनी देखभाल योजना का पालन करें और अस्वस्थ महसूस होने पर अपनी कैंसर देखभाल टीम से संपर्क करें।",
  watchAction: "सलाह के लिए अपनी कैंसर देखभाल टीम से संपर्क करें और अपनी देखभाल योजना का पालन करें।",
  urgentAction: "साँस लेने में दिक्कत, अचानक भ्रम या खून बहना बंद न होने पर अभी स्थानीय आपातकालीन सेवा को फ़ोन करें। अन्यथा तत्काल जाँच के लिए अपनी कैंसर देखभाल टीम को तुरंत फ़ोन करें।",
  disclaimer: "केवल जानकारी के लिए। यह चिकित्सीय निदान नहीं है। चिकित्सा सलाह के लिए अपनी कैंसर देखभाल टीम से संपर्क करें।",
  quick: "त्वरित शुरुआत", dismiss: "त्वरित शुरुआत बंद करें", review: "चेतावनी और रुझान देखें",
  before: "निजी उपयोग से पहले डेमो मिटाएँ", install: "प्रिंट करें या ऑफ़लाइन इंस्टॉल करें",
  log: "तापमान या लक्षण दर्ज करें", print: "क्लिनिक सारांश प्रिंट करें", pdf: "प्रिंट करें या PDF सहेजें",
  copy: "कैंसर देखभाल टीम के लिए नोट कॉपी करें", call: "कैंसर देखभाल टीम को फ़ोन करें", copied: "कॉपी हो गया",
  mode: "डेमो मोड", defaultWatch: "निगरानी (डिफ़ॉल्ट)", spike: "तत्काल चेतावनी",
  preview: "हैंडओवर देखें", close: "पूर्वावलोकन बंद करें",
  simulate: "चेतावनी आज़माएँ", simulation: "केवल अभ्यास के लिए — रिकॉर्ड में सहेजा नहीं जाएगा",
  hypothetical: "काल्पनिक तापमान", history: "दो पहले के उदाहरण जोड़ें (99.6°F और 99.8°F)",
  sustained: "लगातार बढ़ा हुआ तापमान", profile: "देखभाल प्रोफ़ाइल", visit: "अगली क्लिनिक मुलाकात",
  reminders: "रिमाइंडर डाउनलोड करें (.ics)", schedule: "कल से 14 दिनों तक स्थानीय समय 08:00 और 20:00 पर, और सहेजी गई क्लिनिक तिथि।",
  edit: "बदलें", save: "प्रोफ़ाइल सहेजें", add: "रिकॉर्ड जोड़ें", parse: "विवरण भरें", addItem: "कार्य जोड़ें",
  cycle: "चक्र का दिन", latest: "नवीनतम तापमान", safety: "सुरक्षा सूची", recent: "हाल के रिकॉर्ड",
  current: "वर्तमान चक्र", last: "पिछले 24 घंटे", missing: "कोई माप नहीं", viewAll: "सभी देखें",
  entries: "हाल की प्रविष्टियाँ", trend: "तापमान का रुझान", care: "देखभाल के पृष्ठ",
};

export const dictionary = { en, hi };

export function hindiReason(reason: string) {
  return reason.replace(/^Temperature (.+) is in the watch range\.$/, "तापमान $1 निगरानी सीमा में है।")
    .replace(/^Temperature (.+) reached or exceeded (.+)\.$/, "तापमान $1 तय सीमा $2 पर या उससे अधिक है।")
    .replace(/^Reported symptom:/, "दर्ज लक्षण:").replace(/^Multiple symptoms:/, "कई लक्षण:");
}
