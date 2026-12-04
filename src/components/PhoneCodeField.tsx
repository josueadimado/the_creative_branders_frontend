import { useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { countryByCode, flagEmoji } from "../data/countries";
import CountryCodeModal from "./CountryCodeModal";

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
  const { t } = useTranslation("common");
  const calling = countryByCode(dialCode);
  const [open, setOpen] = useState(false);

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

      <div className="mt-2 flex border border-mist bg-paper focus-within:border-deep">
        <button
          type="button"
          aria-label={
            calling
              ? t("countryCodeAria", { name: calling.name, dial: calling.dial })
              : t("chooseDialCode")
          }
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
          placeholder={t("numberPlaceholder")}
          value={number}
          onChange={(event) => onNumberChange(event.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-[17px] font-normal text-navy outline-none"
        />
      </div>

      <CountryCodeModal open={open} value={dialCode} onClose={() => setOpen(false)} onChange={onDialCodeChange} />
    </div>
  );
}

/** Kept for older imports — prefer `flagEmoji` from `data/countries`. */
export { flagEmoji } from "../data/countries";

/** Joins the calling code and local number for storage, e.g. "+233 24…". */
export function phoneWithCode(dialCode: string, phone: string): string {
  const number = phone.trim();
  if (!number) return "";
  const match = countryByCode(dialCode);
  const combined = match ? `+${match.dial} ${number}` : number;
  return combined.slice(0, 40);
}
