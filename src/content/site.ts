/**
 * Company details used across the site.
 * Pages should read from here instead of typing the email, phone, or legal name themselves.
 * Text in [square brackets] is still waiting for the owner. Do not invent those values.
 * The server keeps a copy of these details in backend/apps/core/site_settings.py.
 */

/** The name visitors see. `site.name` below is this same name, for older files. */
const brandName = "The Creative Branders" as const;

export const site = {
  brandName,
  name: brandName,
  /** Registered company name. Use this on the footer and the legal pages. */
  legalName: "The Creative Branders LTD",
  jurisdiction: "Ghana",
  registrationAuthority: "Office of the Registrar of Companies (ORC), Ghana",
  /** Leave blank and the legal pages skip this line. */
  registrationNumber: "",
  /** Street or GhanaPost address. Leave blank and the legal pages show only Accra, Ghana. */
  streetAddress: "",
  address: {
    city: "Accra",
    region: "Greater Accra",
    country: "Ghana",
    countryCode: "GH",
  },
  email: "hello@thecreativebranders.com",
  /** Digits with a leading plus. This number can receive calls. Use it only on tel: links. */
  phoneE164: "+233598158589",
  /** The call number, with spaces, for people to read. Always show it as "Call: …". */
  phoneDisplay: "+233 59 815 8589",
  whatsapp: {
    /** Country code plus the number, digits only. Use it only on wa.me links. This line cannot receive calls. */
    number: "233206783693",
    /** The WhatsApp number, with spaces. Always show it as "WhatsApp: …". */
    display: "+233 20 678 3693",
    defaultMessage: "Hello The Creative Branders, I'd like to talk about a project.",
  },
  url: "https://thecreativebranders.com",
  social: {
    linkedin: "https://www.linkedin.com/company/thecreativebranders",
    instagram: "https://www.instagram.com/thecreativebranders",
    facebook: "https://www.facebook.com/thecreativebranders",
    x: "https://x.com/TheCBranders",
  },
  /** Inner pages read as "Page — The Creative Branders". The homepage puts the name first. */
  titleJoin: " — ",
  /** Used for the homepage tab, the share title, and the footer. Keep this spelling everywhere. */
  tagline: "Designed for Intelligent Growth",
  description:
    "We're the strategy and technology partner behind growing businesses. We take the pressure off your day, so you can focus on your customers and your next move.",
  /**
   * Set launched to true when a product should be a real link.
   * The menu, the sitemap, and Google's list all follow this flag.
   * The page address keeps working either way, so it can be shared directly.
   */
  smartcrm: { launched: false },
  academy: { launched: false },
  /** Interest list for the online AI masterclass. Share /ai-masterclass while gauging demand. */
  masterclass: { launched: true },
} as const;

/**
 * The extra lines under "Who we are" on the legal pages.
 * A blank registration number or street is left out.
 */
export function legalPlaceLines(locale: "en" | "fr" = "en"): string[] {
  const lines: string[] = [];
  if (site.registrationNumber.trim()) {
    lines.push(
      locale === "fr"
        ? `Numéro d’enregistrement : ${site.registrationNumber}.`
        : `Registration number: ${site.registrationNumber}.`,
    );
  }
  if (site.streetAddress.trim()) {
    lines.push(site.streetAddress.trim());
  }
  lines.push(`${site.address.city}, ${site.address.country}`);
  lines.push(locale === "fr" ? `E-mail : ${site.email}.` : `Email: ${site.email}.`);
  lines.push(locale === "fr" ? `Appel : ${site.phoneDisplay}.` : `Call: ${site.phoneDisplay}.`);
  lines.push(`WhatsApp: ${site.whatsapp.display}.`);
  return lines;
}
