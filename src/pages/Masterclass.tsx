import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import ConsentCheckbox from "../components/ConsentCheckbox";
import { useBotGuard } from "../components/BotGuard";
import PhoneCodeField, { phoneWithCode } from "../components/PhoneCodeField";
import Seo from "../components/Seo";
import TextHero from "../components/TextHero";
import { masterclass } from "../content/masterclass";
import { site } from "../content/site";
import { track, trackWaitlistSignup } from "../lib/analytics";
import { postMasterclassInterest } from "../lib/api";

const fieldClass =
  "mt-2 w-full border border-mist bg-paper px-4 py-3.5 text-[17px] text-navy outline-none transition-colors focus:border-deep";

/**
 * Interest-only page: people join the list; schedule and pricing come later.
 */
export default function Masterclass() {
  return (
    <>
      <Seo {...masterclass.seo} index={site.masterclass.launched} />
      <TextHero kicker={masterclass.hero.kicker} title={masterclass.hero.title} lede={masterclass.hero.lede} />

      <section className="bg-paper py-28 sm:py-36">
        <div className="mx-auto max-w-3xl px-6">
          <MasterclassForm />
        </div>
      </section>

      <section className="bg-navy py-20">
        <div className="mx-auto max-w-6xl px-6 type-body text-white/70">
          {masterclass.footer}{" "}
          <Link
            to="/contact"
            className="text-signal transition-colors hover:text-white"
            onClick={() => track("start_project_click", { location: "ai-masterclass" })}
          >
            {masterclass.footerLink}
          </Link>
        </div>
      </section>
    </>
  );
}

function MasterclassForm() {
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
      setError("Please agree so we can update you about this masterclass.");
      return;
    }
    if (!industry) {
      setStatus("error");
      setError("Please choose an industry so we can shape the session.");
      return;
    }
    if (!role.trim()) {
      setStatus("error");
      setError("Please enter your current work or position.");
      return;
    }
    if (!message.trim()) {
      setStatus("error");
      setError("Please tell us what you would love to learn or gain from this masterclass.");
      return;
    }
    if (!contactMethod) {
      setStatus("error");
      setError("Please choose Phone or WhatsApp.");
      return;
    }
    const numberFull = phoneWithCode(dialCode, number);
    if (!numberFull) {
      setStatus("error");
      setError(contactMethod === "whatsapp" ? "Please enter your WhatsApp number." : "Please enter your phone number.");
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
      setError(err instanceof Error ? err.message : "We could not send that. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="border border-white/15 bg-navy p-10 text-white sm:p-12">
        <p className="type-title">{masterclass.form.success}</p>
        {masterclass.form.followUp ? <p className="type-lede mt-4 text-white/70">{masterclass.form.followUp}</p> : null}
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
      <h3 className="type-title text-navy">{masterclass.form.title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate">{masterclass.form.intro}</p>

      <label className="type-caption mt-8 block font-medium text-navy" htmlFor="mc-name">
        Name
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
        Email <span className="text-slate">(optional)</span>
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
          Preferred contact
          <span className="text-red-600" aria-hidden="true">
            {" *"}
          </span>
        </legend>
        <p className="mt-1 text-sm leading-6 text-slate">Choose Phone or WhatsApp — we’ll ask for that number only.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {(
            [
              { value: "phone", label: "Phone" },
              { value: "whatsapp", label: "WhatsApp" },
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
          label={contactMethod === "whatsapp" ? "WhatsApp" : "Phone"}
          id="mc-contact-number"
          name="mc-contact-number"
          dialCode={dialCode}
          number={number}
          required
          onDialCodeChange={setDialCode}
          onNumberChange={setNumber}
        />
      ) : null}

      <label className="type-caption mt-5 block font-medium text-navy" htmlFor="mc-industry">
        Which industry best fits your profession
        <select
          id="mc-industry"
          required
          value={industry}
          onChange={(event) => setIndustry(event.target.value)}
          className={fieldClass}
        >
          {masterclass.industries.map((option) => (
            <option key={option.label} value={option.value} disabled={option.value === ""}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="type-caption mt-5 block font-medium text-navy" htmlFor="mc-role">
        Current work/position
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

      <label className="type-caption mt-5 block font-medium text-navy" htmlFor="mc-experience">
        Experience with AI <span className="text-slate">(optional)</span>
        <select
          id="mc-experience"
          value={experience}
          onChange={(event) => setExperience(event.target.value)}
          className={fieldClass}
        >
          {masterclass.experienceLevels.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="type-caption mt-5 block font-medium text-navy" htmlFor="mc-message">
        What would you love to learn/gain from this masterclass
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
        {status === "sending" ? "Sending…" : masterclass.form.submit}
      </button>
    </form>
  );
}
