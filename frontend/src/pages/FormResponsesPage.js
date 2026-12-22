import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Shell, Back, api } from "../components/UI";
function display(field, r) {
  const value = r.responses.find((a) => a.elementId === field.id)?.value;
  if (value == null || value === "") return "No answer";
  return (
    [value]
      .flat()
      .map((v) => field.options?.find((o) => o.value === v)?.label ?? String(v))
      .join(", ") || "None"
  );
}
export default function FormResponsesPage() {
  const { id } = useParams(),
    [page, move] = useState(1),
    [data, set] = useState(null),
    [q, search] = useState(""),
    [error, fail] = useState(false);
  useEffect(() => {
    let active = true;
    set(null);
    fail(false);
    Promise.all([
      api.get("/forms/" + id),
      api.get("/responses/form/" + id + "?page=" + page),
    ])
      .then(([f, r]) => active && set({ form: f.data, ...r.data }))
      .catch(() => active && fail(true));
    return () => {
      active = false;
    };
  }, [id, page]);
  const rows = data?.responses.filter((r) =>
    [
      r.respondent?.name || "Anonymous",
      r.respondent?.email,
      ...data.form.elements.map((f) => display(f, r)),
    ]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  return (
    <Shell>
      <Back />
      {error ? (
        <p role="alert">
          Could not load responses. Check your access and try again.
        </p>
      ) : !data ? (
        <p>Loading responses…</p>
      ) : (
        <>
          <h1>{data.form.title}</h1>
          <div className="row tools">
            <h2>Responses ({data.pagination.totalResponses})</h2>
            <input
              className="search"
              aria-label="Search this page"
              type="search"
              placeholder="Search this page"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <section className="list">
            {!rows.length && (
              <p>{q ? "No matches on this page." : "No responses yet."}</p>
            )}
            {rows.map((r) => (
              <details key={r._id}>
                <summary>
                  {r.respondent?.name || "Anonymous"} ·{" "}
                  {new Date(r.createdAt).toLocaleString()}
                </summary>
                {r.respondent?.email}
                <dl>
                  {data.form.elements.map((f) => (
                    <div key={f.id}>
                      <dt>{f.label}</dt>
                      <dd>{display(f, r)}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            ))}
          </section>
          {data.pagination.totalPages > 1 && (
            <div className="row">
              <button disabled={page === 1} onClick={() => move(page - 1)}>
                Previous
              </button>
              {page} / {data.pagination.totalPages}
              <button
                disabled={!data.pagination.hasNextPage}
                onClick={() => move(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </Shell>
  );
}
