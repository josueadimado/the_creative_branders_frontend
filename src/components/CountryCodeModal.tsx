import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { countries, flagEmoji, type CountryOption } from "../data/countries";

type Props = {
  open: boolean;
  value: string;
  onClose: () => void;
  onChange: (code: string) => void;
};

/**
 * Full-screen modal to pick a country calling code.
 * Shared by the masterclass phone field and the project brief form.
 */
export default function CountryCodeModal({ open, value, onClose, onChange }: Props) {
  const { t } = useTranslation("common");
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

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handle = window.setTimeout(() => searchRef.current?.focus(), 0);
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(handle);
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  function pick(item: CountryOption) {
    onChange(item.code);
    onClose();
  }

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
      <button type="button" aria-label={t("close")} className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[min(36rem,88vh)] w-full max-w-md flex-col overflow-hidden rounded-[1.5rem] border border-mist bg-white shadow-[0_24px_60px_rgba(14,30,43,0.22)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-mist px-5 py-4">
          <div>
            <p id={titleId} className="font-display text-xl font-semibold text-navy">
              {t("chooseCountry")}
            </p>
            <p className="mt-0.5 text-sm font-normal text-slate">{t("chooseCountryHint")}</p>
          </div>
          <button
            type="button"
            aria-label={t("close")}
            className="rounded-xl border border-mist p-2 text-slate transition-colors hover:bg-paper hover:text-navy"
            onClick={onClose}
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
              placeholder={t("searchCountry")}
              autoComplete="off"
              className="w-full rounded-xl border border-mist bg-paper py-3 pl-10 pr-3 text-[15px] font-normal text-navy outline-none placeholder:text-slate/70 focus:border-deep focus:bg-white"
            />
          </label>
        </div>

        <ul id={listId} role="listbox" className="min-h-0 flex-1 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <li className="px-5 py-12 text-center text-sm font-normal text-slate">{t("noCountries")}</li>
          ) : (
            filtered.map((item) => {
              const selected = item.code === value;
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
  );
}
