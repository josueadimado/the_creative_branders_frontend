import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";

export type ModalSelectOption = {
  value: string;
  label: string;
  /** When true, the row cannot be chosen (often the empty placeholder). */
  disabled?: boolean;
};

type Props = {
  id: string;
  /** Shown above the field. Leave empty when a parent already draws the label. */
  label?: string;
  /** Small note under the label. */
  hint?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: ModalSelectOption[];
  required?: boolean;
  /** Text on the closed field when nothing is chosen yet. */
  placeholder?: string;
  /** Title inside the modal. Defaults to the field label. */
  modalTitle?: string;
  className?: string;
};

/**
 * A select that opens a centered searchable modal instead of the browser menu.
 * Used on public forms and in Desk so every dropdown feels the same.
 */
export default function ModalSelect({
  id,
  label,
  hint,
  name,
  value,
  onChange,
  options,
  required = false,
  placeholder = "Choose…",
  modalTitle,
  className = "",
}: Props) {
  const { t } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const titleId = useId();

  const selected = options.find((item) => item.value === value && item.value !== "");
  const choosable = options.filter((item) => !item.disabled);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return choosable;
    return choosable.filter((item) => item.label.toLowerCase().includes(needle) || item.value.toLowerCase().includes(needle));
  }, [choosable, query]);

  function close() {
    setOpen(false);
    setQuery("");
  }

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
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

  function pick(next: string) {
    onChange(next);
    close();
  }

  const showSearch = choosable.length > 8;
  const heading = modalTitle || label || "Choose an option";

  const modal =
    open && typeof document !== "undefined"
      ? createPortal(
          <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
            <button type="button" aria-label={t("close")} className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]" onClick={close} />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-10 flex max-h-[min(36rem,88vh)] w-full max-w-md flex-col overflow-hidden rounded-[1.5rem] border border-mist bg-white shadow-[0_24px_60px_rgba(14,30,43,0.22)]"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-mist px-5 py-4">
                <p id={titleId} className="font-display text-xl font-semibold text-navy">
                  {heading}
                </p>
                <button
                  type="button"
                  aria-label={t("close")}
                  className="rounded-xl border border-mist p-2 text-slate transition-colors hover:bg-paper hover:text-navy"
                  onClick={close}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              {showSearch ? (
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
                      placeholder={t("search")}
                      autoComplete="off"
                      className="w-full rounded-xl border border-mist bg-paper py-3 pl-10 pr-3 text-[15px] font-normal text-navy outline-none placeholder:text-slate/70 focus:border-deep focus:bg-white"
                    />
                  </label>
                </div>
              ) : null}

              <ul id={listId} role="listbox" className="min-h-0 flex-1 overflow-y-auto py-2">
                {filtered.length === 0 ? (
                  <li className="px-5 py-12 text-center text-sm font-normal text-slate">{t("noMatches")}</li>
                ) : (
                  filtered.map((item) => {
                    const isOn = item.value === value;
                    return (
                      <li key={item.value || item.label} role="option" aria-selected={isOn}>
                        <button
                          type="button"
                          onClick={() => pick(item.value)}
                          className={`flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-tint/70 ${
                            isOn ? "bg-tint" : ""
                          }`}
                        >
                          <span className="min-w-0 flex-1 text-[15px] font-medium text-navy">{item.label}</span>
                          {isOn ? <Check size={18} className="shrink-0 text-deep" aria-hidden="true" /> : null}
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
    <div className={label ? "block" : undefined}>
      {label ? (
        <label htmlFor={id} className="type-caption block font-medium text-navy">
          {label}
          {required ? (
            <span className="text-red-600" aria-hidden="true">
              {" *"}
            </span>
          ) : null}
        </label>
      ) : null}
      {hint ? <p className="mt-1 text-sm text-slate">{hint}</p> : null}

      {/* Hidden input so required forms still work with browser validation helpers. */}
      <input id={id} name={name} value={value} required={required} readOnly tabIndex={-1} className="sr-only" aria-hidden="true" />

      <button
        type="button"
        id={label ? undefined : id}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(true)}
        className={`mt-2 flex w-full items-center justify-between gap-3 border border-mist bg-paper px-4 py-3.5 text-left text-[17px] outline-none transition-colors hover:border-deep focus:border-deep ${className}`}
      >
        <span className={selected ? "text-navy" : "text-slate"}>{selected ? selected.label : placeholder}</span>
        <ChevronDown size={18} className="shrink-0 text-slate" aria-hidden="true" />
      </button>

      {modal}
    </div>
  );
}
