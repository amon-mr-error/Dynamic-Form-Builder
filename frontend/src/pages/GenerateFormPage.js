import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  BriefcaseBusiness,
  GraduationCap,
  MessageSquareText,
  ArrowUpRight,
} from "lucide-react";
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
            <h1>
              What do you want to <em>ask?</em>
            </h1>
            <p>
              Describe the form, the fields you need and which answers are
              required.
            </p>
            <form onSubmit={generate} className="paper">
              <textarea
                rows="5"
                aria-label="Form description"
                value={prompt}
                disabled={busy}
                onChange={(e) => set(e.target.value)}
                placeholder="Create a simple HR form…"
              />
              <div className="row">
                <small>Saved as a draft</small>
                <button disabled={busy || !prompt.trim()}>
                  <Sparkles />
                  {busy ? "Generating…" : "Generate form"}
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
            </form>
            <h3>Try an example</h3>
            {[
              "Create a simple HR form",
              "Student registration with name, email, phone and course selection",
              "Workshop feedback with a 1–5 rating and optional comments",
            ].map((t, i) => (
              <button
                className="example"
                key={t}
                disabled={busy}
                onClick={() => set(t)}
              >
                {
                  [
                    <BriefcaseBusiness />,
                    <GraduationCap />,
                    <MessageSquareText />,
                  ][i]
                }
                <span>
                  {
                    ["HR intake", "Student registration", "Workshop feedback"][
                      i
                    ]
                  }
                  <small>{t}</small>
                </span>
                <ArrowUpRight />
              </button>
            ))}
          </>
        )}
      </div>
    </Shell>
  );
}
