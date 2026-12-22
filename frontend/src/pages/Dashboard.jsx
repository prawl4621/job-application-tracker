import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Send,
  ClipboardList,
  MessagesSquare,
  Trophy,
  CircleX,
  Search,
  ArrowDownWideNarrow,
  ChevronDown,
  Plus,
  List,
  Columns3,
  UserRound,
  LogOut,
  X,
  Pencil,
  Trash2,
  ExternalLink,
  Download,
  StickyNote,
} from "lucide-react";
import {
  siLinear,
  siStripe,
  siNotion,
  siFigma,
  siSpotify,
  siVercel,
  siAirbnb,
  siDropbox,
  siGithub,
  siAsana,
  siShopify,
} from "simple-icons";
import { loadWorkspace, request } from "../utils/api";

const logos = [
  siLinear,
  siStripe,
  siNotion,
  siFigma,
  siSpotify,
  siVercel,
  siAirbnb,
  siDropbox,
  siGithub,
  siAsana,
  siShopify,
];
const stages = [
  ["applied", "Applied", Send],
  ["oa", "Assessment", ClipboardList],
  ["interview", "Interview", MessagesSquare],
  ["offer", "Offer", Trophy],
  ["rejected", "Rejected", CircleX],
];
const filters = [["all", "All applications", BriefcaseBusiness], ...stages];
const options = stages.map(([key, name]) => (
  <option key={key} value={key}>
    {name}
  </option>
));
const today = () => new Date().toLocaleDateString("sv-SE");
const format = (date) =>
  new Date(date + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

function Logo({ company }) {
  const logo = logos.find(
    (x) => x.title.toLowerCase() === company.toLowerCase(),
  );
  return (
    <span className="logo" aria-hidden="true">
      {logo ? (
        <svg viewBox="0 0 24 24" width="22" fill={"#" + logo.hex}>
          <path d={logo.path} />
        </svg>
      ) : (
        company[0]?.toUpperCase()
      )}
    </span>
  );
}

function Editor({ item, close, save, busy, error }) {
  const ref = useRef(null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    ref.current.showModal();
  }, []);
  function submit(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.target));
    for (const key of Object.keys(fields)) fields[key] = fields[key].trim();
    save({ ...fields, id: item.id });
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="editor-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="row">
        <h2 id="editor-title">
          {confirm
            ? "Delete application?"
            : item.id
              ? "Edit application"
              : "Add application"}
        </h2>
        <button aria-label="Close" disabled={busy} onClick={close}>
          <X />
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {confirm ? (
        <>
          <p>
            This permanently removes {item.role_title} at {item.company_name}.
          </p>
          <footer>
            <button disabled={busy} onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button
              className="danger"
              disabled={busy}
              onClick={() => save(item, true)}
            >
              Delete application
            </button>
          </footer>
        </>
      ) : null}
      <form hidden={confirm} onSubmit={submit}>
        <label>
          Company
          <input
            name="company_name"
            required
            pattern=".*\S.*"
            maxLength="120"
            defaultValue={item.company_name}
            placeholder="Company name"
          />
        </label>
        <label>
          Job title
          <input
            name="role_title"
            required
            pattern=".*\S.*"
            maxLength="120"
            defaultValue={item.role_title}
            placeholder="e.g. Software Engineer"
          />
        </label>
        <div className="pair">
          <label>
            Status
            <select name="status" defaultValue={item.status}>
              {options}
            </select>
          </label>
          <label>
            Date applied
            <input
              type="date"
              required
              name="date_applied"
              defaultValue={item.date_applied || today()}
            />
          </label>
        </div>
        <label>
          Job link <small>(optional)</small>
          <input
            type="url"
            name="job_link"
            pattern="https?://.+"
            maxLength="500"
            defaultValue={item.job_link}
            placeholder="https://…"
          />
        </label>
        <label>
          Notes <small>(optional)</small>
          <textarea
            rows="3"
            maxLength="4000"
            name="notes"
            defaultValue={item.notes}
            placeholder="Next steps, contacts or reminders"
          />
        </label>
        <footer>
          {item.id && (
            <button
              type="button"
              className="remove"
              disabled={busy}
              onClick={() => setConfirm(true)}
            >
              <Trash2 />
              Delete
            </button>
          )}
          <button type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button disabled={busy} className="primary">
            {busy ? "Saving…" : item.id ? "Save changes" : "Add application"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}

function exportRows(rows) {
  const quote = (value) => {
    const s = String(value ?? "");
    return (
      '"' + (/^\s*[=+@-]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"'
    );
  };
  const csv = [
    ["Company", "Job title", "Status", "Date applied", "Link", "Notes"],
    ...rows.map((r) => [
      r.company_name,
      r.role_title,
      stages.find((s) => s[0] === r.status)?.[1],
      r.date_applied,
      r.job_link,
      r.notes,
    ]),
  ];
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv.map((row) => row.map(quote).join(",")).join("\r\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  link.download = "applications-" + today() + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export default function Dashboard() {
  const [apps, setApps] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("Newest first");
  const [board, setBoard] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    loadWorkspace()
      .then(setApps)
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => setNotice(""), 2400);
      return () => clearTimeout(id);
    }
  }, [notice]);
  if (!apps)
    return (
      <main className="auth">
        {error ? (
          <div role="alert">
            {error}
            <button onClick={() => location.reload()}>Retry</button>
          </div>
        ) : (
          "Opening your workspace…"
        )}
      </main>
    );
  const workspace = localStorage.getItem("applyflow.workspace") || "My workspace";
  const guest = workspace === "Demo workspace";
  const matches = (a, key) => key === "all" || a.status === key;
  const rows = apps
    .filter(
      (a) =>
        matches(a, filter) &&
        [a.company_name, a.role_title, a.notes].some((v) =>
          v?.toLowerCase().includes(query.trim().toLowerCase()),
        ),
    )
    .sort((a, b) =>
      sort === "Company A–Z"
        ? a.company_name.localeCompare(b.company_name)
        : (sort === "Newest first" ? 1 : -1) *
          (b.date_applied.localeCompare(a.date_applied) || b.id - a.id),
    );
  function edit(item) {
    setEditing(item);
    setError("");
  }
  async function save(item, remove = false) {
    setBusy(true);
    setError("");
    try {
      const result = await request(
        "/applications" + (item.id ? "/" + item.id : ""),
        remove ? "DELETE" : item.id ? "PUT" : "POST",
        remove ? undefined : item,
      );
      setApps((prev) =>
        remove
          ? prev.filter((x) => x.id !== item.id)
          : item.id
            ? prev.map((x) => (x.id === item.id ? item : x))
            : [...prev, { ...item, id: result.id }],
      );
      if (!item.id) {
        setQuery("");
        setFilter("all");
        setSort("Newest first");
      }
      setEditing(null);
      setNotice(
        remove
          ? "Application deleted"
          : item.id
            ? "Changes saved"
            : "Application added",
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function entry(a) {
    return (
      <article className="entry" key={a.id}>
        <button className="company" onClick={() => edit(a)}>
          <Logo company={a.company_name} />
          <span>{a.company_name}</span>
        </button>
        <button className="role" onClick={() => edit(a)}>
          {a.role_title}
        </button>
        <div className={"badge " + a.status}>
          <i />
          {stages.find((s) => s[0] === a.status)?.[1]}
          <ChevronDown />
          <select
            aria-label={"Status at " + a.company_name + " for " + a.role_title}
            disabled={busy}
            value={a.status}
            onChange={(e) => save({ ...a, status: e.target.value })}
          >
            {options}
          </select>
        </div>
        <time>{format(a.date_applied)}</time>
        <div className="actions">
          {/^https?:\/\//i.test(a.job_link) && (
            <a
              href={a.job_link}
              target="_blank"
              rel="noreferrer"
              title="Open job posting"
            >
              <ExternalLink />
            </a>
          )}
          {a.notes && (
            <button
              title={a.notes}
              aria-label={"Notes for " + a.company_name}
              onClick={() => edit(a)}
            >
              <StickyNote />
            </button>
          )}
          <button
            title="Edit application"
            aria-label={"Edit " + a.company_name}
            onClick={() => edit(a)}
          >
            <Pencil />
          </button>
        </div>
      </article>
    );
  }
  return (
    <>
      <header>
        <div className="wrap row">
          <Link className="brand" to="/">
            <img src={import.meta.env.BASE_URL+"favicon.svg"} alt="" />
            Applyflow
          </Link>
          <div className="account">
            <UserRound />
            <span>{workspace}</span>
            {guest ? (
              <Link to="/login">Sign in</Link>
            ) : (
              <button
                onClick={() => {
                  localStorage.removeItem("applyflow.token");
                  location.assign(import.meta.env.VITE_API_ORIGIN ? "#/login" : "/login");
                }}
              >
                <LogOut />
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="wrap">
        <section className="hero">
          <h1>Job applications</h1>
          <p>Track every opportunity from application to offer.</p>
          <button
            className="primary"
            onClick={() =>
              edit({ status: filter === "all" ? "applied" : filter })
            }
          >
            <Plus />
            Add application
          </button>
        </section>
        <nav aria-label="Filter by status">
          {filters.map(([key, name, Icon]) => (
            <button
              key={key}
              className={key}
              aria-pressed={filter === key}
              onClick={() => setFilter(filter === key ? "all" : key)}
            >
              <span>
                <Icon />
                {name}
              </span>
              <strong>{apps.filter((a) => matches(a, key)).length}</strong>
            </button>
          ))}
        </nav>
        <div className="tools">
          <div className="search">
            <Search />
            <input
              aria-label="Search applications"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, role or notes…"
            />
            {query && (
              <button aria-label="Clear search" onClick={() => setQuery("")}>
                <X />
              </button>
            )}
          </div>
          <div className="sort">
            <ArrowDownWideNarrow />
            {sort}
            <ChevronDown />
            <select
              aria-label="Sort applications"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              {["Newest first", "Oldest first", "Company A–Z"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <button
            className="export"
            title="Export visible applications as CSV"
            aria-label="Export CSV"
            disabled={!rows.length}
            onClick={() => exportRows(rows)}
          >
            <Download />
          </button>
          <div className="toggle">
            {[List, Columns3].map((Icon, i) => (
              <button
                key={i}
                title={i ? "Board view" : "List view"}
                aria-label={i ? "Board view" : "List view"}
                aria-pressed={board === !!i}
                onClick={() => setBoard(!!i)}
              >
                <Icon />
              </button>
            ))}
          </div>
        </div>
        {!editing && error && <p role="alert">{error}</p>}
        {!rows.length ? (
          <div className="empty">
            <h2>
              {apps.length
                ? "No matching applications"
                : "Add your first application"}
            </h2>
            {apps.length > 0 && (
              <button
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : board ? (
          <div className="board">
            {stages
              .filter(([k]) => filter === "all" || k === filter)
              .map(([k, n]) => {
                const cards = rows.filter((a) => a.status === k);
                return (
                  <section key={k}>
                    <h3 className={k}>
                      <i />
                      {n} · {cards.length}
                      <button
                        aria-label={"Add " + n}
                        onClick={() => edit({ status: k })}
                      >
                        <Plus />
                      </button>
                    </h3>
                    {cards.map(entry)}
                  </section>
                );
              })}
          </div>
        ) : (
          <section className="table">
            <div className="entry headings">
              <span>Company</span>
              <span>Job title</span>
              <span>Status</span>
              <span>Date applied</span>
              <span>Actions</span>
            </div>
            {rows.map(entry)}
          </section>
        )}
        <div className="foot">
          {rows.length} of {apps.length} applications
        </div>
      </main>
      {editing && (
        <Editor
          item={editing}
          close={() => edit(null)}
          save={save}
          busy={busy}
          error={error}
        />
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </>
  );
}
