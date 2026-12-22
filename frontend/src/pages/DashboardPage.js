import Fan from "../components/Fan";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, FileText, Search, Copy, BarChart3 } from "lucide-react";
import { Shell, api } from "../components/UI";
export default function DashboardPage() {
  const [forms, setForms] = useState(null),
    [pub, setPub] = useState(false),
    [q, search] = useState(""),
    [error, fail] = useState(""),
    [busy, setBusy] = useState(""),
    [copied, copy] = useState("");
  useEffect(() => {
    let active = true;
    setForms(null);
    fail("");
    api
      .get(pub ? "/forms/public" : "/forms")
      .then((r) => active && setForms(r.data))
      .catch(
        () => active && fail("Could not load forms. Refresh to try again."),
      );
    return () => {
      active = false;
    };
  }, [pub]);
  async function action(f, type) {
    const id = f._id;
    if (
      type === "delete" &&
      !window.confirm("Permanently delete “" + f.title + "”?")
    )
      return;
    setBusy(id);
    fail("");
    try {
      if (type === "copy") {
        await navigator.clipboard.writeText(
          window.location.origin + "/form/" + id,
        );
        copy(id);
        setTimeout(() => copy(""), 2000);
      } else if (type === "delete") {
        await api.delete("/forms/" + id);
        setForms((old) => old.filter((x) => x._id !== id));
      } else {
        await api.put("/forms/" + id, { status: "published" });
        setForms((old) =>
          old.map((x) => (x._id === id ? { ...x, status: "published" } : x)),
        );
      }
    } catch (e) {
      fail(
        e.response?.data?.message ||
          "Could not " + type + " this form. Try again.",
      );
    } finally {
      setBusy("");
    }
  }
  const list = forms?.filter((f) =>
    f.title.toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <Shell>
      <div className="banner">
        <Fan />
        <div>
          <h1>Form workspace</h1>
          <p>Build forms, share links and review responses.</p>
          <Link className="primary" to="/generate">
            <Plus />
            New form
          </Link>
        </div>
      </div>
      <div className="row tools">
        <div>
          {["My forms", "Public forms"].map((t, i) => (
            <button
              key={t}
              disabled={!!busy}
              className="quiet"
              aria-pressed={pub === !!i}
              onClick={() => {
                setPub(!!i);
                search("");
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="search">
          <Search />
          <input
            type="search"
            aria-label="Search forms"
            placeholder="Search forms"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <section className="list">
        {!forms && !error && <p>Loading forms…</p>}
        {list?.length === 0 && (
          <div className="empty">
            <FileText />
            <h2>
              {q
                ? "No matching forms"
                : pub
                  ? "No public forms"
                  : "Create your first form"}
            </h2>
            <p>
              {q
                ? "Try a different search."
                : pub
                  ? "Published forms will appear here."
                  : "Describe what you need and review the draft before publishing."}
            </p>
            {!pub && !q && <Link to="/generate">Start with a prompt →</Link>}
          </div>
        )}
        {list?.map((f) => {
          const live = f.status === "published",
            path = "/form/" + f._id;
          return (
            <article className="row" key={f._id}>
              <div className="identity">
                <FileText />
                <div>
                  <Link to={path}>{f.title}</Link>
                  <small>
                    {pub ? (
                      f.user?.name
                    ) : (
                      <>
                        <b className={live ? "live" : ""}>{f.status}</b>{" "}
                        {f.updatedAt && "Updated " + new Date(f.updatedAt).toLocaleDateString()}
                      </>
                    )}
                  </small>
                </div>
              </div>
              {pub ? (
                <Link to={path}>Open form →</Link>
              ) : (
                <div className="actions">
                  <Link className="quiet" to={path + "/responses"}>
                    <BarChart3 />
                    Responses
                  </Link>
                  <button
                    className="secondary"
                    disabled={!!busy}
                    onClick={() => action(f, live ? "copy" : "publish")}
                  >
                    {live ? (
                      <>
                        <Copy />
                        {copied === f._id ? "Copied" : "Copy link"}
                      </>
                    ) : (
                      "Publish"
                    )}
                  </button>
                  <button
                    className="quiet danger"
                    aria-label={"Delete " + f.title}
                    disabled={!!busy}
                    onClick={() => action(f, "delete")}
                  >
                    <Trash2 />
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </Shell>
  );
}
