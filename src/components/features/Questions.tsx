import { useLanguage } from "../layout/Language";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { QuestionsSchema } from "../../lib/schemas";
import type { Care } from "../ui/care";

export default function Questions({ questions = [], update }: {
  questions?: string[]; update?: Care["update"];
}) {
  const { t, lang } = useLanguage();
  const [draft, setDraft] = useState("");
  const full = questions.length >= 20;
  return <section className="clinicQuestions">
    <h3>{t.questions}</h3>
    {questions.length > 0 && <ol>
      {questions.map((question, index) => <li key={index}>
        <div><span>{question}</span>
          {update && <button className="icon" aria-label={t.removeQuestion + (index + 1)}
            onClick={() => update({ questions: questions.filter((_, i) => i !== index) })}>
            <Trash2/>
          </button>}
        </div>
      </li>)}
    </ol>}
    {update && <form onSubmit={event => {
      event.preventDefault();
      const result = QuestionsSchema.safeParse([...questions, draft]);
      if (!result.success) return;
      update({ questions: result.data });
      setDraft("");
    }}>
      <label>{t.newQuestion} <span className="counter">{draft.length}/200</span>
        <input type="text" maxLength={200} disabled={full} value={draft}
          placeholder={full ? t.full : t.ask}
          onChange={event => setDraft(event.target.value)}/>
      </label>
      <button className="outline" disabled={full || !draft.trim()}><Plus/>{t.addQuestion}</button>
      <small role="status">{lang === "hi" ? "20 में से " + questions.length + " प्रश्न" : questions.length + " of 20 questions"}</small>
    </form>}
    <div className="questions" aria-hidden="true"><hr/><hr/></div>
  </section>;
}
