import { useState } from "react";
import { api } from "./UI";
export default function FormPreview({ form, preview = true }) {
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, fail] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (preview || busy) return;
    const data = new FormData(e.currentTarget),
      responses = [];
    for (const el of form.elements) {
      const all = data.getAll(el.id);
      if (el.type === "checkbox" && el.validation?.required && !all.length) {
        fail("Please select an option for " + el.label);
        e.currentTarget.elements.namedItem(el.id)?.[0]?.focus();
        return;
      }
      const value =
        el.type === "checkbox"
          ? el.options?.length
            ? all
            : !!all.length
          : el.type === "rating" && all.length
            ? Number(all[0])
            : all[0];
      if (value !== undefined && value !== "")
        responses.push({ elementId: el.id, value });
    }
    fail("");
    setBusy(true);
    try {
      await api.post("/responses", {
        formId: form._id,
        responses,
        metadata: { browser: navigator.userAgent, device: navigator.userAgent },
      });
      setDone(true);
    } catch (e) {
      fail(e.response?.data?.message || "Submission failed. Try again.");
    } finally {
      setBusy(false);
    }
  }
  if (done)
    return (
      <section className="paper" role="status">
        <h1>Response received</h1>
        <p>
          {form.settings?.successMessage || "Thank you for your submission."}
        </p>
      </section>
    );
  return (
    <form className="paper sheet" onSubmit={submit}>
      <h1>{form.title}</h1>
      <p>{form.description}</p>
      {form.elements.map(
        ({
          id,
          type,
          label,
          options = [],
          validation: v = {},
          placeholder,
        }) => {
          const props = {
            id,
            name: id,
            required: v.required,
            placeholder,
            minLength: v.minLength,
            maxLength: v.maxLength,
            pattern: v.pattern,
            min: v.min,
            max: v.max,
          };
          const title = (
            <>
              {label}
              {v.required && <span className="required"> *</span>}
            </>
          );
          if (
            type === "rating" ||
            type === "radio" ||
            (type === "checkbox" && options.length)
          ) {
            const choices =
              type === "rating"
                ? [1, 2, 3, 4, 5].map((value) => ({ label: value, value }))
                : options;
            return (
              <fieldset key={id}>
                <legend>{title}</legend>
                <div className={type === "rating" ? "scale" : ""}>
                  {choices.map((o) => (
                    <label className="choice" key={o.value}>
                      <input
                        type={type === "checkbox" ? "checkbox" : "radio"}
                        name={id}
                        value={o.value}
                        required={type !== "checkbox" && v.required}
                      />
                      {o.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          }
          if (type === "checkbox")
            return (
              <label key={id} className="choice">
                <input type="checkbox" {...props} />
                {title}
              </label>
            );
          if (type === "file")
            return (
              <p role="alert" key={id}>
                {label} — file storage is unavailable.
              </p>
            );
          return (
            <label key={id}>
              {title}
              {type === "select" ? (
                <select {...props}>
                  <option value="">Choose an option</option>
                  {options.map((o) => (
                    <option value={o.value} key={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : type === "textarea" ? (
                <textarea {...props} rows="4" />
              ) : (
                <input type={type} {...props} />
              )}
            </label>
          );
        },
      )}
      {error && <p role="alert">{error}</p>}
      <button
        disabled={
          preview ||
          busy ||
          form.elements.some((e) => e.type === "file" && e.validation?.required)
        }
      >
        {busy ? "Submitting…" : form.settings?.submitButtonText || "Submit"}
      </button>
    </form>
  );
}
