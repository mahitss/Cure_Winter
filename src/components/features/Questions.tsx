import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { QuestionsSchema } from "../../lib/schemas";
import type { Care } from "../ui/care";

export default function Questions({ questions = [], update }: {
  questions?: string[]; update?: Care["update"];
}) {
  const [draft, setDraft] = useState("");
  const full = questions.length >= 20;
  return <section className="clinicQuestions">
    <h3>Questions for Your Oncologist</h3>
    {questions.length > 0 && <ol>
      {questions.map((question, index) => <li key={index}>
        <div><span>{question}</span>
          {update && <button className="icon" aria-label={"Remove question " + (index + 1)}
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
      <label>New question <span className="counter">{draft.length}/200</span>
        <input type="text" maxLength={200} disabled={full} value={draft}
          placeholder={full ? "Remove a question to add another" : "What would you like to ask?"}
          onChange={event => setDraft(event.target.value)}/>
      </label>
      <button className="outline" disabled={full || !draft.trim()}><Plus/>Add Question</button>
      <small role="status">{questions.length} of 20 questions</small>
    </form>}
    <div className="questions" aria-hidden="true"><hr/><hr/></div>
  </section>;
}
