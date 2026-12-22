import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Brand, api, Back } from "../components/UI";
import FormPreview from "../components/FormPreview";
export default function FillFormPage() {
  const { id } = useParams(),
    [form, set] = useState(null),
    [error, fail] = useState(false);
  useEffect(() => {
    let active = true;
    set(null);
    fail(false);
    api
      .get("/forms/" + id)
      .then((r) => active && set(r.data))
      .catch(() => active && fail(true));
    return () => {
      active = false;
    };
  }, [id]);
  return (
    <main className="narrow">
      {localStorage.getItem("token") ? <Back /> : <Brand />}
      {error ? (
        <p role="alert">
          This form is unavailable. Check the link with the owner.
        </p>
      ) : form ? (
        <>
          {form.status !== "published" && (
            <p>Preview only. This form is not accepting responses.</p>
          )}
          <FormPreview form={form} preview={form.status !== "published"} />
        </>
      ) : (
        <p>Loading form…</p>
      )}
    </main>
  );
}
