import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Globe, Search, X } from "lucide-react";
import { countries, countryByCode, type CountryOption } from "../data/countries";

/** Stops the browser from filling saved phone numbers into these fields. */
const noSuggest = {
  autoComplete: "off",
  autoCorrect: "off",
  autoCapitalize: "off",
  spellCheck: false,
} as const;

type Props = {
  /** Label shown above the field, such as "Phone" or "WhatsApp". */
  label: string;
  /** Unique id for the number input (needed for accessibility). */
  id: string;
  /** Name used when the form is submitted to the browser (not the API). */
  name: string;
  /** ISO country code for the dial prefix, such as "GH". */
  dialCode: string;
  /** Local number only — the country code is chosen separately. */
  number: string;
  /** Marks the field as required for HTML validation. */
  required?: boolean;
  onDialCodeChange: (code: string) => void;
  onNumberChange: (value: string) => void;
};

/**
 * Phone or WhatsApp input with a searchable country calling-code modal.
 * Lists every country in the shared world list (flag + dial code + name).
 */
export default function PhoneCodeField({
  label,
  id,
  name,
  dialCode,
  number,
  required = false,
  onDialCodeChange,
  onNumberChange,
}: Props) {
  const calling = countryByCode(dialCode);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const titleId = useId();

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase().replace(/^\+/, "");
    if (!needle) return countries;
    return countries.filter((item) => {
      return (
        item.name.toLowerCase().includes(needle) ||
        item.dial.includes(needle) ||
        item.code.toLowerCase().includes(needle)
      );
    });
  }, [query]);

  function close() {
    setOpen(false);
    setQuery("");
  }

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Wait a tick so the modal is in the DOM before focusing search.
    const handle = window.setTimeout(() => searchRef.current?.focus(), 0);

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(handle);
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function pick(item: CountryOption) {
    onDialCodeChange(item.code);
    close();
  }

  const modal =
    open && typeof document !== "undefined"
      ? createPortal(
          <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
            {/* Dimmed backdrop — tap outside to close */}
            <button
              type="button"
              aria-label="Close country picker"
              className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
              onClick={close}
            />

            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-10 flex max-h-[min(36rem,88vh)] w-full max-w-md flex-col overflow-hidden rounded-[1.5rem] border border-mist bg-white shadow-[0_24px_60px_rgba(14,30,43,0.22)]"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-mist px-5 py-4">
                <div>
                  <p id={titleId} className="font-display text-xl font-semibold text-navy">
                    Choose country
                  </p>
                  <p className="mt-0.5 text-sm font-normal text-slate">Pick the dial code for your number</p>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  className="rounded-xl border border-mist p-2 text-slate transition-colors hover:bg-paper hover:text-navy"
                  onClick={close}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="shrink-0 border-b border-mist p-4">
                <label className="relative block">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchRef}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search country or code"
                    {...noSuggest}
                    className="w-full rounded-xl border border-mist bg-paper py-3 pl-10 pr-3 text-[15px] font-normal text-navy outline-none placeholder:text-slate/70 focus:border-deep focus:bg-white"
                  />
                </label>
              </div>

              <ul id={listId} role="listbox" className="min-h-0 flex-1 overflow-y-auto py-2">
                {filtered.length === 0 ? (
                  <li className="px-5 py-12 text-center text-sm font-normal text-slate">
                    No countries match that search.
                  </li>
                ) : (
                  filtered.map((item) => {
                    const selected = item.code === dialCode;
                    return (
                      <li key={item.code} role="option" aria-selected={selected}>
                        <button
                          type="button"
                          onClick={() => pick(item)}
                          className={`flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-tint/70 ${
                            selected ? "bg-tint" : ""
                          }`}
                        >
                          <span className="text-xl leading-none" aria-hidden="true">
                            {flagEmoji(item.code)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-medium text-navy">{item.name}</span>
                            <span className="block text-sm tabular-nums text-slate">+{item.dial}</span>
                          </span>
                          {selected ? <Check size={18} className="shrink-0 text-deep" aria-hidden="true" /> : null}
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="type-caption mt-5 block font-medium text-navy">
      <label htmlFor={id}>
        {label}
        {required ? (
          <span className="text-red-600" aria-hidden="true">
            {" *"}
          </span>
        ) : null}
      </label>

      {/* One box so the flag/code and the number feel like a single field. */}
      <div className="mt-2 flex border border-mist bg-paper focus-within:border-deep">
        <button
          type="button"
          aria-label={calling ? `Country code ${calling.name} +${calling.dial}` : "Choose country calling code"}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="flex shrink-0 items-center gap-1.5 border-r border-mist px-3 py-3.5 text-left transition-colors hover:bg-white"
        >
          {calling ? (
            <>
              <span className="text-base leading-none" aria-hidden="true">
                {flagEmoji(calling.code)}
              </span>
              <span className="text-sm tabular-nums text-navy">+{calling.dial}</span>
            </>
          ) : (
            <Globe className="size-4 text-slate" aria-hidden="true" />
          )}
          <ChevronDown className="size-3.5 shrink-0 text-slate" aria-hidden="true" />
        </button>

        <input
          id={id}
          name={name}
          type="text"
          inputMode="tel"
          required={required}
          {...noSuggest}
          placeholder="Number"
          value={number}
          onChange={(event) => onNumberChange(event.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-[17px] font-normal text-navy outline-none"
        />
      </div>

      {modal}
    </div>
  );
}

/** Turns a country code such as GH into a flag emoji drawn by the browser. */
export function flagEmoji(code: string): string {
  return code
    .toUpperCase()
    .replace(/./g, (letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)));
}

/** Joins the calling code and local number for storage, e.g. "+233 24…". */
export function phoneWithCode(dialCode: string, phone: string): string {
  const number = phone.trim();
  if (!number) return "";
  const match = countryByCode(dialCode);
  const combined = match ? `+${match.dial} ${number}` : number;
  return combined.slice(0, 40);
}
