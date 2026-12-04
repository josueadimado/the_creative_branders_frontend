import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Mail, MessageCircle, Phone, Sparkles, Trash2 } from "lucide-react";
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

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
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
  return `Registered ${when(value)}`;
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-tint px-3 py-1 text-sm font-medium text-deep">
      {children}
    </span>
  );
}

function Fact({
  label,
  value,
  href,
}: {
  label: string;
  value?: string;
  href?: string;
}) {
  if (!value) return null;
  return (
    <div className="grid gap-1 border-b border-mist/80 py-3.5 last:border-0 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm text-slate">{label}</dt>
      <dd className="min-w-0 break-words text-sm font-medium text-navy">
        {href ? (
          <a className="text-deep hover:underline" href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined}>
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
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
  const whatsapp = digits(row.whatsapp);
  const phone = digits(row.phone);
  const hasAttribution = Boolean(
    row.utm_source ||
      row.utm_medium ||
      row.utm_campaign ||
      row.utm_content ||
      row.landing_page ||
      row.referrer,
  );

  return (
    <section className="mx-auto max-w-5xl">
      <Link className="inline-flex items-center gap-1 text-sm text-slate transition-colors hover:text-navy" to="/desk/masterclass">
        <ChevronLeft size={16} aria-hidden="true" />
        Back to interest list
      </Link>

      {/* Profile header — gradient band + overlapping avatar, like a contact profile */}
      <div className="mt-4 overflow-hidden rounded-[1.75rem] border border-mist bg-white">
        <div
          className="h-24 bg-[linear-gradient(135deg,#0E1E2B_0%,#1F6E8C_52%,#4AA3C6_100%)] sm:h-28"
          aria-hidden="true"
        />
        <div className="px-5 pb-6 sm:px-8 sm:pb-8">
          <div className="-mt-10 flex flex-col gap-5 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 items-end gap-4">
              <span className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl border-4 border-white bg-tint font-display text-2xl font-semibold text-deep shadow-[0_10px_28px_rgba(14,30,43,0.14)] sm:h-24 sm:w-24 sm:text-3xl">
                {initials(row.name)}
              </span>
              <div className="min-w-0 pb-0.5 pt-12 sm:pt-14">
                <p className="text-sm font-medium text-deep">AI Masterclass interest</p>
                <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-navy sm:text-4xl">
                  {row.name}
                </h1>
                {row.role ? <p className="mt-1 text-base text-slate">{row.role}</p> : null}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 sm:pb-1">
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
                  <MessageCircle size={16} aria-hidden="true" />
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

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-mist pt-5">
            {industry ? <Chip>{industry}</Chip> : null}
            {experience ? <Chip>{experience}</Chip> : null}
            <span className="text-sm text-slate">{receivedLine(row.created_at)}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(17rem,0.85fr)]">
        {/* Featured message */}
        <section className="rounded-[1.5rem] border border-mist bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-tint text-deep">
              <Sparkles size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-navy">What they want to learn</h2>
              <p className="text-sm text-slate">From their registration form</p>
            </div>
          </div>
          {row.message ? (
            <blockquote className="mt-6 border-l-[3px] border-deep/40 bg-paper/70 px-5 py-4 text-[17px] leading-relaxed text-navy">
              <p className="whitespace-pre-wrap">{row.message}</p>
            </blockquote>
          ) : (
            <p className="mt-6 text-sm text-slate">No note was left with this registration.</p>
          )}
        </section>

        {/* Details column */}
        <div className="grid gap-5">
          <section className="rounded-[1.5rem] border border-mist bg-white px-5 py-2 sm:px-6">
            <h2 className="border-b border-mist py-4 font-display text-lg font-semibold text-navy">How to reach them</h2>
            <dl>
              <Fact label="Email" value={row.email || undefined} href={row.email ? `mailto:${row.email}` : undefined} />
              <Fact label="Phone" value={row.phone} href={phone ? `tel:${phone}` : undefined} />
              <Fact
                label="WhatsApp"
                value={row.whatsapp}
                href={whatsapp ? `https://wa.me/${whatsapp}` : undefined}
              />
              <Fact label="Industry" value={industry} />
              <Fact label="Position" value={row.role} />
              <Fact label="AI experience" value={experience} />
              <Fact label="Privacy" value={row.consent_at ? when(row.consent_at) : undefined} />
            </dl>
          </section>

          {hasAttribution ? (
            <section className="rounded-[1.5rem] border border-mist bg-white px-5 py-2 sm:px-6">
              <h2 className="border-b border-mist py-4 font-display text-lg font-semibold text-navy">How they found you</h2>
              <dl>
                <Fact label="Source" value={row.utm_source} />
                <Fact label="Medium" value={row.utm_medium} />
                <Fact label="Campaign" value={row.utm_campaign} />
                <Fact label="Content" value={row.utm_content} />
                <Fact label="Landing page" value={row.landing_page} />
                <Fact label="Referrer" value={row.referrer} />
              </dl>
            </section>
          ) : null}
        </div>
      </div>

      <div className="mt-8 flex justify-end border-t border-mist pt-5">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-red-800 transition-colors hover:bg-red-50"
          onClick={remove}
        >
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
