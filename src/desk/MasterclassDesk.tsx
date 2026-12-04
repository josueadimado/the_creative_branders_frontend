import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Mail, Phone, Sparkles, Trash2 } from "lucide-react";
import { masterclass } from "../content/masterclass";
import { deskJson, when } from "./api";
import { DeskHeading, Notice, TextInput } from "./ui";

type Interest = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  industry: string;
  role?: string;
  experience?: string;
  message?: string;
  consent_at?: string;
  created_at: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  landing_page?: string;
  referrer?: string;
};

const industryLabel = Object.fromEntries(masterclass.industries.map((item) => [item.value, item.label]));
const experienceLabel = Object.fromEntries(masterclass.experienceLevels.map((item) => [item.value, item.label]));

function labelFor(map: Record<string, string>, value?: string) {
  if (!value) return "";
  return map[value] || value;
}

function digits(value?: string) {
  return (value || "").replace(/\D/g, "");
}

function contactLine(row: Interest): string {
  if (row.whatsapp) return `WhatsApp ${row.whatsapp}`;
  if (row.phone) return `Phone ${row.phone}`;
  if (row.email) return row.email;
  return "No contact left";
}

function receivedLine(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const time = date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  if (date.toDateString() === new Date().toDateString()) return `Registered today at ${time}`;
  return when(value);
}

function detailLine(label: string, value?: string) {
  if (!value) return null;
  return (
    <div className="border-b border-mist px-5 py-3 last:border-0">
      <dt className="text-xs uppercase tracking-wide text-slate">{label}</dt>
      <dd className="mt-1 break-words text-navy">{value}</dd>
    </div>
  );
}

export default function MasterclassDesk() {
  const { id } = useParams();
  if (id) return <InterestDetail id={id} />;
  return <InterestList />;
}

function InterestList() {
  const [rows, setRows] = useState<Interest[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const search = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
    const handle = window.setTimeout(() => {
      deskJson<Interest[]>(`/masterclass/${search}`)
        .then(setRows)
        .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load interest list."))
        .finally(() => setReady(true));
    }, 200);
    return () => window.clearTimeout(handle);
  }, [query]);

  const byIndustry = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      const key = labelFor(industryLabel, row.industry) || "Other";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [rows]);

  return (
    <section>
      <DeskHeading
        title="AI Masterclass"
        lede="People who registered interest. Open anyone to see what they want to learn and how to reach them."
      />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-md flex-1">
          <TextInput
            placeholder="Search by name, contact, industry, or message"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {ready ? (
          <p className="text-sm text-slate">
            <span className="font-medium text-navy">{rows.length}</span>
            {rows.length === 1 ? " person" : " people"}
            {query.trim() ? " matching" : " on the list"}
          </p>
        ) : null}
      </div>

      {error ? <Notice kind="bad">{error}</Notice> : null}

      {ready && rows.length > 0 && byIndustry.length > 1 ? (
        <p className="mb-4 text-sm leading-6 text-slate">
          {byIndustry.slice(0, 5).map(([name, count], index) => (
            <span key={name}>
              {index > 0 ? <span aria-hidden="true"> · </span> : null}
              <span className="text-navy">{name}</span> ({count})
            </span>
          ))}
        </p>
      ) : null}

      {ready && rows.length === 0 ? (
        <div className="rounded-2xl border border-mist bg-white px-6 py-16 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-tint text-deep">
            <Sparkles size={22} aria-hidden="true" />
          </span>
          <p className="mt-4 text-lg font-semibold text-navy">
            {query.trim() ? "No matches for that search." : "No masterclass interest yet."}
          </p>
          {!query.trim() ? (
            <a className="btn mt-5 rounded-full border border-mist bg-white text-navy" href="/ai-masterclass">
              Open the interest page
            </a>
          ) : null}
        </div>
      ) : null}

      {rows.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-mist bg-white">
          <div className="hidden border-b border-mist bg-paper/60 px-5 py-3 text-xs font-medium uppercase tracking-wide text-slate sm:grid sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_7rem] sm:gap-4">
            <span>Name</span>
            <span>Work</span>
            <span>Contact</span>
            <span className="text-right">Registered</span>
          </div>
          <ul>
            {rows.map((row) => {
              const work = [row.role, labelFor(industryLabel, row.industry)].filter(Boolean).join(" · ");
              const experience = labelFor(experienceLabel, row.experience);
              return (
                <li key={row.id} className="border-b border-mist last:border-0">
                  <Link
                    to={`/desk/masterclass/${row.id}`}
                    className="grid gap-2 px-5 py-4 transition-colors hover:bg-paper sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_7rem] sm:items-start sm:gap-4"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium text-navy">{row.name}</span>
                      {row.message ? (
                        <span className="mt-1 block truncate text-sm text-slate">{row.message}</span>
                      ) : experience ? (
                        <span className="mt-1 block truncate text-sm text-slate">{experience}</span>
                      ) : null}
                    </span>
                    <span className="min-w-0 text-sm text-slate">
                      <span className="block truncate sm:pt-0.5">{work || "—"}</span>
                      {experience && row.message ? (
                        <span className="mt-1 block truncate text-slate/80">{experience}</span>
                      ) : null}
                    </span>
                    <span className="min-w-0 truncate text-sm text-slate sm:pt-0.5">{contactLine(row)}</span>
                    <span className="text-sm text-slate sm:pt-0.5 sm:text-right">{when(row.created_at)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function InterestDetail({ id }: { id: string }) {
  const navigate = useNavigate();
  const [row, setRow] = useState<Interest | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancel = false;
    deskJson<Interest>(`/masterclass/${id}/`)
      .then((loaded) => {
        if (!cancel) setRow(loaded);
      })
      .catch((err: unknown) => {
        if (!cancel) setError(err instanceof Error ? err.message : "Could not open that interest.");
      });
    return () => {
      cancel = true;
    };
  }, [id]);

  async function remove() {
    if (!row || !window.confirm(`Remove ${row.name} from the interest list?`)) return;
    await deskJson(`/masterclass/${id}/`, { method: "DELETE" });
    navigate("/desk/masterclass");
  }

  if (!row) {
    return error ? <Notice kind="bad">{error}</Notice> : <p className="text-sm text-slate">Loading interest…</p>;
  }

  const industry = labelFor(industryLabel, row.industry);
  const experience = labelFor(experienceLabel, row.experience);
  const subtitle = [row.role, industry, experience].filter(Boolean).join(" · ");
  const whatsapp = digits(row.whatsapp);
  const phone = digits(row.phone);

  return (
    <section>
      <Link className="inline-flex items-center gap-1 text-sm text-slate hover:text-navy" to="/desk/masterclass">
        <ChevronLeft size={16} aria-hidden="true" />
        AI Masterclass
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-navy">{row.name}</h1>
          {subtitle ? <p className="mt-1 text-sm text-slate">{subtitle}</p> : null}
          <p className="mt-1 text-sm text-slate">{receivedLine(row.created_at)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {row.email ? (
            <a className="btn btn-inverse rounded-full" href={`mailto:${row.email}`}>
              <Mail size={16} aria-hidden="true" />
              Email
            </a>
          ) : null}
          {whatsapp ? (
            <a
              className="btn rounded-full border border-mist bg-white text-navy"
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          ) : null}
          {phone && phone !== whatsapp ? (
            <a className="btn rounded-full border border-mist bg-white text-navy" href={`tel:${phone}`}>
              <Phone size={16} aria-hidden="true" />
              Call
            </a>
          ) : null}
        </div>
      </div>

      <div className="mt-6 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="rounded-2xl border border-mist bg-white p-5 sm:p-6">
          <h2 className="font-semibold text-navy">What they want to learn</h2>
          {row.message ? (
            <p className="mt-4 whitespace-pre-wrap leading-relaxed text-navy">{row.message}</p>
          ) : (
            <p className="mt-4 text-sm text-slate">No note was left with this registration.</p>
          )}
        </section>

        <dl className="rounded-2xl border border-mist bg-white">
          <div className="border-b border-mist px-5 py-3 font-semibold text-navy">Details</div>
          {detailLine("Email", row.email || undefined)}
          {detailLine("Phone", row.phone)}
          {detailLine("WhatsApp", row.whatsapp)}
          {detailLine("Industry", industry)}
          {detailLine("Current work / position", row.role)}
          {detailLine("AI experience", experience)}
          {detailLine("Source", row.utm_source)}
          {detailLine("Medium", row.utm_medium)}
          {detailLine("Campaign", row.utm_campaign)}
          {detailLine("Content", row.utm_content)}
          {detailLine("Landing page", row.landing_page)}
          {detailLine("Referrer", row.referrer)}
          {detailLine("Agreed to privacy", row.consent_at ? when(row.consent_at) : undefined)}
        </dl>
      </div>

      <div className="mt-6 flex justify-end">
        <button type="button" className="inline-flex items-center gap-2 text-sm text-red-800" onClick={remove}>
          <Trash2 size={16} aria-hidden="true" />
          Remove from list
        </button>
      </div>
      {error ? (
        <div className="mt-3">
          <Notice kind="bad">{error}</Notice>
        </div>
      ) : null}
    </section>
  );
}
