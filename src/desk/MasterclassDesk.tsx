import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowUpRight,
  Briefcase,
  ChevronLeft,
  Mail,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { flagEmoji } from "../components/PhoneCodeField";
import { masterclass } from "../content/masterclass";
import { countryFromPhone } from "../data/countries";
import { deskJson, when } from "./api";
import { Notice, TextInput } from "./ui";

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

function preferredContact(row: Interest): { kind: "whatsapp" | "phone" | "email" | "none"; text: string } {
  if (row.whatsapp) return { kind: "whatsapp", text: row.whatsapp };
  if (row.phone) return { kind: "phone", text: row.phone };
  if (row.email) return { kind: "email", text: row.email };
  return { kind: "none", text: "No contact left" };
}

/** Country guessed from WhatsApp first, then phone — both carry the dial code. */
function countryForInterest(row: Interest) {
  return countryFromPhone(row.whatsapp) || countryFromPhone(row.phone);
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
          <a
            className="text-deep hover:underline"
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noreferrer" : undefined}
          >
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

function ContactTile({
  href,
  icon,
  label,
  value,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noreferrer" : undefined}
      className="group flex items-start gap-3 rounded-2xl border border-mist bg-paper/60 px-4 py-3.5 transition-colors hover:border-deep/30 hover:bg-tint/70"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-deep shadow-[0_1px_0_rgba(14,30,43,0.04)]">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-medium uppercase tracking-wide text-slate">{label}</span>
        <span className="mt-0.5 block truncate text-sm font-medium text-navy group-hover:text-deep">{value}</span>
      </span>
    </a>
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

  const withWhatsApp = useMemo(() => rows.filter((row) => Boolean(row.whatsapp)).length, [rows]);
  const topIndustry = byIndustry[0];

  return (
    <section>
      {/* Page intro */}
      <div className="overflow-hidden rounded-[1.75rem] border border-mist bg-white">
        <div className="relative px-6 py-7 sm:px-8 sm:py-8">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-tint/80 blur-2xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-10 h-40 w-40 rounded-full bg-[radial-gradient(circle_at_center,rgba(74,163,198,0.18),transparent_70%)]"
            aria-hidden="true"
          />
          <div className="relative flex flex-wrap items-start justify-between gap-5">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 text-sm font-medium text-deep">
                <Sparkles size={16} aria-hidden="true" />
                Interest list
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-navy sm:text-4xl">
                AI Masterclass
              </h1>
            </div>
            <a
              className="btn rounded-full border border-mist bg-white text-navy"
              href="/ai-masterclass"
              target="_blank"
              rel="noreferrer"
            >
              View public page
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>

          {ready && rows.length > 0 && !query.trim() ? (
            <div className="relative mt-7 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-mist/80 bg-paper/80 px-4 py-3.5">
                <p className="text-xs font-medium uppercase tracking-wide text-slate">On the list</p>
                <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-navy">{rows.length}</p>
              </div>
              <div className="rounded-2xl border border-mist/80 bg-paper/80 px-4 py-3.5">
                <p className="text-xs font-medium uppercase tracking-wide text-slate">Left WhatsApp</p>
                <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-navy">{withWhatsApp}</p>
              </div>
              <div className="rounded-2xl border border-mist/80 bg-paper/80 px-4 py-3.5">
                <p className="text-xs font-medium uppercase tracking-wide text-slate">Top industry</p>
                <p className="mt-1 truncate font-display text-lg font-semibold text-navy sm:text-xl">
                  {topIndustry ? topIndustry[0] : "—"}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-6 mb-4 flex flex-wrap items-end justify-between gap-4">
        <div className="relative max-w-md flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate"
            aria-hidden="true"
          />
          <TextInput
            className="pl-10"
            placeholder="Search by name, contact, industry, or message"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {ready ? (
          <p className="text-sm text-slate">
            <span className="font-medium text-navy">{rows.length}</span>
            {rows.length === 1 ? " person" : " people"}
            {query.trim() ? " matching" : " showing"}
          </p>
        ) : null}
      </div>

      {error ? <Notice kind="bad">{error}</Notice> : null}

      {ready && rows.length === 0 ? (
        <div className="rounded-[1.75rem] border border-dashed border-mist bg-white px-6 py-20 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-tint text-deep">
            <Sparkles size={22} aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-xl font-semibold text-navy">
            {query.trim() ? "No matches for that search." : "No masterclass interest yet."}
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate">
            {query.trim()
              ? "Try another name, number, or industry word."
              : "When someone registers on the public page, they will show up here."}
          </p>
          {!query.trim() ? (
            <a className="btn mt-6 rounded-full border border-mist bg-white text-navy" href="/ai-masterclass">
              Open the interest page
            </a>
          ) : null}
        </div>
      ) : null}

      {rows.length > 0 ? (
        <ul className="overflow-hidden rounded-[1.75rem] border border-mist bg-white">
          {rows.map((row, index) => {
            const industry = labelFor(industryLabel, row.industry);
            const experience = labelFor(experienceLabel, row.experience);
            const contact = preferredContact(row);
            const country = countryForInterest(row);
            const ContactIcon =
              contact.kind === "whatsapp" ? MessageCircle : contact.kind === "phone" ? Phone : Mail;

            return (
              <li key={row.id} className="border-b border-mist last:border-0">
                <Link
                  to={`/desk/masterclass/${row.id}`}
                  className="group flex items-start gap-3 px-5 py-4 transition-colors hover:bg-paper/80 sm:gap-4 sm:px-6 sm:py-5"
                >
                  <span
                    className="mt-3 w-6 shrink-0 text-center text-sm font-medium tabular-nums text-slate sm:mt-3.5 sm:w-7"
                    aria-label={`Interest ${index + 1}`}
                  >
                    {index + 1}
                  </span>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-tint font-display text-sm font-semibold text-deep transition-transform duration-200 group-hover:scale-[1.03]">
                    {initials(row.name)}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className="font-display text-lg font-semibold tracking-tight text-navy group-hover:text-deep">
                        {row.name}
                      </span>
                      <span className="shrink-0 text-sm text-slate">{when(row.created_at)}</span>
                    </span>

                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate">
                      {country ? (
                        <>
                          <span className="inline-flex items-center gap-1.5">
                            <span aria-hidden="true">{flagEmoji(country.code)}</span>
                            <span>{country.name}</span>
                          </span>
                          {row.role || industry || experience ? <span aria-hidden="true">·</span> : null}
                        </>
                      ) : null}
                      {row.role ? <span>{row.role}</span> : null}
                      {row.role && industry ? <span aria-hidden="true">·</span> : null}
                      {industry ? <span>{industry}</span> : null}
                      {experience ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{experience}</span>
                        </>
                      ) : null}
                    </span>

                    {row.message ? (
                      <span className="mt-2 line-clamp-2 text-sm leading-6 text-navy/80">{row.message}</span>
                    ) : null}

                    <span className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-mist bg-paper/70 px-3 py-1 text-sm text-slate">
                      <ContactIcon size={14} className="shrink-0 text-deep" aria-hidden="true" />
                      <span className="truncate">{contact.text}</span>
                    </span>
                  </span>

                  <ArrowUpRight
                    size={18}
                    className="mt-1 hidden shrink-0 text-slate opacity-0 transition-opacity group-hover:opacity-100 sm:block"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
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
  const country = countryForInterest(row);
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
    <section>
      <Link
        className="inline-flex items-center gap-1 text-sm text-slate transition-colors hover:text-navy"
        to="/desk/masterclass"
      >
        <ChevronLeft size={16} aria-hidden="true" />
        Back to interest list
      </Link>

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
            {country ? (
              <Chip>
                <span aria-hidden="true">{flagEmoji(country.code)}</span>
                {country.name}
              </Chip>
            ) : null}
            {industry ? <Chip>{industry}</Chip> : null}
            {experience ? <Chip>{experience}</Chip> : null}
            <span className="text-sm text-slate">{receivedLine(row.created_at)}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.9fr)]">
        <div className="grid gap-5">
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
              <blockquote className="mt-6 border-l-[3px] border-deep/40 bg-[linear-gradient(180deg,rgba(227,240,246,0.55),rgba(245,246,243,0.9))] px-5 py-5 text-[17px] leading-relaxed text-navy">
                <p className="whitespace-pre-wrap">{row.message}</p>
              </blockquote>
            ) : (
              <p className="mt-6 text-sm text-slate">No note was left with this registration.</p>
            )}
          </section>

          <section className="rounded-[1.5rem] border border-mist bg-white p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-tint text-deep">
                <Briefcase size={18} aria-hidden="true" />
              </span>
              <h2 className="font-display text-lg font-semibold text-navy">About their work</h2>
            </div>
            <dl className="mt-2">
              <Fact
                label="Country"
                value={country ? `${flagEmoji(country.code)} ${country.name}` : undefined}
              />
              <Fact label="Position" value={row.role} />
              <Fact label="Industry" value={industry} />
              <Fact label="AI experience" value={experience} />
              <Fact label="Privacy" value={row.consent_at ? when(row.consent_at) : undefined} />
            </dl>
          </section>
        </div>

        <div className="grid gap-5">
          <section className="rounded-[1.5rem] border border-mist bg-white p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold text-navy">How to reach them</h2>
            <p className="mt-1 text-sm text-slate">Tap a channel to reply straight away.</p>
            <div className="mt-4 grid gap-3">
              {row.email ? (
                <ContactTile
                  href={`mailto:${row.email}`}
                  icon={<Mail size={18} aria-hidden="true" />}
                  label="Email"
                  value={row.email}
                />
              ) : null}
              {row.whatsapp ? (
                <ContactTile
                  href={whatsapp ? `https://wa.me/${whatsapp}` : "#"}
                  icon={<MessageCircle size={18} aria-hidden="true" />}
                  label="WhatsApp"
                  value={row.whatsapp}
                />
              ) : null}
              {row.phone ? (
                <ContactTile
                  href={phone ? `tel:${phone}` : "#"}
                  icon={<Phone size={18} aria-hidden="true" />}
                  label="Phone"
                  value={row.phone}
                />
              ) : null}
              {!row.email && !row.whatsapp && !row.phone ? (
                <p className="rounded-2xl border border-dashed border-mist px-4 py-6 text-sm text-slate">
                  No contact details were left with this registration.
                </p>
              ) : null}
            </div>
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
