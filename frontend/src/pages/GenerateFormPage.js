import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CornerUpLeft } from "lucide-react";
import { Shell, Back, api } from "../components/UI";
import FormPreview from "../components/FormPreview";
export default function GenerateFormPage() {
  const [prompt, set] = useState(""),
    [form, save] = useState(null),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  async function generate(e) {
    e.preventDefault();
    wait(true);
    fail("");
    try {
      const r = await api.post("/forms/generate", { prompt: prompt.trim() });
      save(r.data);
    } catch (e) {
      fail(
        e.response?.data?.message ||
          "Could not reach the form server. Please try again.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <Shell>
      <div className="composer">
        <Back />
        {form ? (
          <>
            <div className="row">
              <h2>Draft preview</h2>
              <Link className="primary" to="/dashboard">
                Manage forms
              </Link>
            </div>
            <p>
              Saved to My forms. Check each question, then publish from your
              dashboard.
            </p>
            <FormPreview form={form} />
            <button className="secondary" onClick={() => save(null)}>
              Create another draft
            </button>
          </>
        ) : (
          <>
            <h1>New form</h1>
            <p>Who’s filling this out, and what do you need from them?</p>
            <form onSubmit={generate} className="paper">
              <textarea
                rows="5"
                aria-label="Form description"
                value={prompt}
                disabled={busy}
                onChange={(e) => set(e.target.value)}
                placeholder="I’m organising a team lunch. Ask for a name, dietary needs and whether they can make it on Friday."
              />
              <div className="row">
                <small>Only you can see the draft.</small>
                <button disabled={busy || !prompt.trim()}>
                  {busy ? "Generating…" : "Generate form"} <ArrowRight />
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
            </form>
            <h3>Start with an example</h3>
            {[
              "Create a simple HR form",
              "Help students sign up for a course. Ask for their name, email, phone and course choice.",
              "Ask everyone to rate the workshop from 1 to 5 and leave an optional comment.",
            ].map((t) => (
              <button
                className="example"
                key={t}
                disabled={busy}
                onClick={(event) => {
                  set(t);
                  event.currentTarget
                    .closest(".composer")
                    .querySelector("textarea")
                    .focus();
                }}
              >
                <span>{t}</span>
                <CornerUpLeft />
              </button>
            ))}
          </>
        )}
      </div>
    </Shell>
  );
}
