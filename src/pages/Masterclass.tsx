import { FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import ConsentCheckbox from "../components/ConsentCheckbox";
import { useBotGuard } from "../components/BotGuard";
import { LocaleLink } from "../components/LocaleLink";
import ModalSelect from "../components/ModalSelect";
import PhoneCodeField, { phoneWithCode } from "../components/PhoneCodeField";
import Seo from "../components/Seo";
import TextHero from "../components/TextHero";
import { site } from "../content/site";
import { track, trackWaitlistSignup } from "../lib/analytics";
import { postMasterclassInterest } from "../lib/api";

const fieldClass =
  "mt-2 w-full border border-mist bg-paper px-4 py-3.5 text-[17px] text-navy outline-none transition-colors focus:border-deep";

const INDUSTRY_VALUES = [
  "marketing",
  "tech",
  "education",
  "finance",
  "health",
  "retail",
  "media",
  "nonprofit",
  "other",
] as const;

const EXPERIENCE_VALUES = ["beginner", "some", "regular", "advanced"] as const;

/**
 * Interest-only page: people join the list; schedule and pricing come later.
 */
export default function Masterclass() {
  const { t, i18n } = useTranslation(["masterclass", "cta"]);
  const isFr = i18n.language?.startsWith("fr");

  return (
    <>
      <Seo
        title={t("masterclass:seoTitle")}
        description={t("masterclass:seoDescription")}
        path={isFr ? "/fr/ai-masterclass" : "/ai-masterclass"}
        index={site.masterclass.launched}
      />
      <TextHero kicker={t("masterclass:kicker")} title={t("masterclass:title")} lede={t("masterclass:lede")} />

      <section className="bg-paper py-28 sm:py-36">
        <div className="mx-auto max-w-3xl px-6">
          <MasterclassForm />
        </div>
      </section>

      <section className="bg-navy py-20">
        <div className="mx-auto max-w-6xl px-6 type-body text-white/70">
          {t("masterclass:footer")}{" "}
          <LocaleLink
            to="/contact"
            className="text-signal transition-colors hover:text-white"
            onClick={() => track("start_project_click", { location: "ai-masterclass" })}
          >
            {t("masterclass:footerLink")}
          </LocaleLink>
        </div>
      </section>
    </>
  );
}

function MasterclassForm() {
  const { t } = useTranslation("masterclass");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  // People pick phone or WhatsApp first, then we show one number field.
  const [contactMethod, setContactMethod] = useState<"" | "phone" | "whatsapp">("");
  const [dialCode, setDialCode] = useState("GH");
  const [number, setNumber] = useState("");
  const [industry, setIndustry] = useState("");
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const bot = useBotGuard();

  const industryOptions = [
    { value: "", label: t("industryPlaceholder"), disabled: true },
    ...INDUSTRY_VALUES.map((value) => ({
      value,
      label: t(`industry_${value}`),
    })),
  ];

  const experienceOptions = [
    { value: "", label: t("experiencePlaceholder"), disabled: true },
    ...EXPERIENCE_VALUES.map((value) => ({
      value,
      label: t(`experience_${value}`),
    })),
  ];

  function chooseContactMethod(next: "phone" | "whatsapp") {
    setContactMethod(next);
    // Clear the number when they switch, so we never mix channels by accident.
    setNumber("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    if (!consent) {
      setStatus("error");
      setError(t("errorConsent"));
      return;
    }
    if (!industry) {
      setStatus("error");
      setError(t("errorIndustry"));
      return;
    }
    if (!role.trim()) {
      setStatus("error");
      setError(t("errorRole"));
      return;
    }
    if (!message.trim()) {
      setStatus("error");
      setError(t("errorMessage"));
      return;
    }
    if (!contactMethod) {
      setStatus("error");
      setError(t("errorContactMethod"));
      return;
    }
    const numberFull = phoneWithCode(dialCode, number);
    if (!numberFull) {
      setStatus("error");
      setError(contactMethod === "whatsapp" ? t("errorWhatsapp") : t("errorPhone"));
      return;
    }
    try {
      await postMasterclassInterest({
        name,
        email: email.trim() || undefined,
        phone: contactMethod === "phone" ? numberFull : "",
        whatsapp: contactMethod === "whatsapp" ? numberFull : "",
        industry,
        role: role.trim(),
        experience: experience || undefined,
        message: message.trim(),
        consent: true,
        ...bot.payload,
      });
      trackWaitlistSignup("masterclass");
      setStatus("success");
      setName("");
      setEmail("");
      setContactMethod("");
      setDialCode("GH");
      setNumber("");
      setIndustry("");
      setRole("");
      setExperience("");
      setMessage("");
      setConsent(false);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : t("errorSend"));
    }
  }

  if (status === "success") {
    return (
      <div className="border border-white/15 bg-navy p-10 text-white sm:p-12">
        <p className="type-title">{t("success")}</p>
        <p className="type-lede mt-4 text-white/70">{t("followUp")}</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative h-fit rounded-card border border-mist bg-white p-10 sm:p-12"
      noValidate
    >
      {bot.field}
      <h3 className="type-title text-navy">{t("formTitle")}</h3>
      <p className="mt-3 text-sm leading-6 text-slate">{t("formIntro")}</p>

      <label className="type-caption mt-8 block font-medium text-navy" htmlFor="mc-name">
        {t("fullName")}
        <span className="text-red-600" aria-hidden="true">
          {" *"}
        </span>
        <input
          id="mc-name"
          required
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={fieldClass}
        />
      </label>

      <label className="type-caption mt-5 block font-medium text-navy" htmlFor="mc-email">
        {t("emailOptional")} <span className="text-slate">{t("optional")}</span>
        <input
          id="mc-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={fieldClass}
        />
      </label>

      <fieldset className="mt-5">
        <legend className="type-caption font-medium text-navy">
          {t("preferredContact")}
          <span className="text-red-600" aria-hidden="true">
            {" *"}
          </span>
        </legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {(
            [
              { value: "phone", label: t("phone") },
              { value: "whatsapp", label: t("whatsapp") },
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              className={`flex cursor-pointer items-center gap-3 border px-4 py-3.5 text-[17px] text-navy transition-colors ${
                contactMethod === option.value ? "border-deep bg-white" : "border-mist bg-paper"
              }`}
            >
              <input
                type="radio"
                name="mc-contact-method"
                value={option.value}
                checked={contactMethod === option.value}
                onChange={() => chooseContactMethod(option.value)}
                className="h-4 w-4 accent-deep"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      {contactMethod ? (
        <PhoneCodeField
          label={contactMethod === "whatsapp" ? t("whatsapp") : t("phone")}
          id="mc-contact-number"
          name="mc-contact-number"
          dialCode={dialCode}
          number={number}
          required
          onDialCodeChange={setDialCode}
          onNumberChange={setNumber}
        />
      ) : null}

      <div className="mt-5">
        <ModalSelect
          id="mc-industry"
          label={t("industryLabel")}
          required
          value={industry}
          onChange={setIndustry}
          placeholder={t("industryPlaceholder")}
          options={industryOptions}
        />
      </div>

      <label className="type-caption mt-5 block font-medium text-navy" htmlFor="mc-role">
        {t("role")}
        <span className="text-red-600" aria-hidden="true">
          {" *"}
        </span>
        <input
          id="mc-role"
          required
          autoComplete="organization-title"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          className={fieldClass}
        />
      </label>

      <div className="mt-5">
        <ModalSelect
          id="mc-experience"
          label={t("experienceLabel")}
          value={experience}
          onChange={setExperience}
          placeholder={t("experiencePlaceholder")}
          options={experienceOptions}
        />
      </div>

      <label className="type-caption mt-5 block font-medium text-navy" htmlFor="mc-message">
        {t("message")}
        <span className="text-red-600" aria-hidden="true">
          {" *"}
        </span>
        <textarea
          id="mc-message"
          rows={4}
          required
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className={`${fieldClass} resize-y`}
        />
      </label>

      <div className="mt-5">
        <ConsentCheckbox id="mc-consent" checked={consent} onChange={setConsent} />
      </div>

      {status === "error" ? (
        <p className="type-caption mt-3 text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={status === "sending"} className="btn btn-inverse btn-full mt-8 disabled:opacity-60">
        {status === "sending" ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
