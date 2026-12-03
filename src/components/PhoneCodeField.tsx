import { ChevronDown, Globe } from "lucide-react";
import { countries, countryByCode } from "../data/countries";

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
 * Phone or WhatsApp input with a country calling-code menu.
 * Shows every country from the shared list (flag + dial code + name).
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

  return (
    <label className="type-caption mt-5 block font-medium text-navy" htmlFor={id}>
      {label}
      {required ? (
        <span className="text-red-600" aria-hidden="true">
          {" *"}
        </span>
      ) : null}
      {/* One box so the flag/code and the number feel like a single field. */}
      <span className="mt-2 flex overflow-hidden border border-mist bg-paper focus-within:border-deep">
        <span className="relative flex shrink-0 self-stretch border-r border-mist">
          <span className="pointer-events-none flex items-center gap-1.5 px-3 py-3.5">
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
          </span>
          <select
            aria-label={calling ? `${calling.name} +${calling.dial}` : "Country calling code"}
            name={`${name}-calling-code`}
            {...noSuggest}
            value={dialCode}
            onChange={(event) => onDialCodeChange(event.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            <option value="">Code</option>
            {countries.map((item) => (
              <option key={item.code} value={item.code}>
                {flagEmoji(item.code)} +{item.dial} {item.name}
              </option>
            ))}
          </select>
        </span>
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
          className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-[17px] text-navy outline-none"
        />
      </span>
    </label>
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
