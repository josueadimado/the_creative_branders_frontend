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

export default function Masterclass() {
  return (
    <>
      <Seo {...masterclass.seo} index={site.masterclass.launched} />
      <TextHero kicker={masterclass.hero.kicker} title={masterclass.hero.title} lede={masterclass.hero.lede} />

      <section className="border-b border-mist bg-white py-10">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 sm:grid-cols-3">
          {masterclass.facts.map((fact) => (
            <div key={fact.label}>
              <p className="type-caption font-semibold text-deep">{fact.label}</p>
              <p className="mt-2 text-sm leading-6 text-slate">{fact.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-paper py-28 sm:py-36">
        <div className="mx-auto grid max-w-6xl gap-20 px-6 lg:grid-cols-2">
          <div className="space-y-14">
            {masterclass.blocks.map((block) => (
              <div key={block.title}>
                <h2 className="type-title text-navy">{block.title}</h2>
                <p className="type-body mt-4 text-slate">{block.body}</p>
              </div>
            ))}
          </div>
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
  // Phone and WhatsApp each keep their own country code (default Ghana +233).
  const [phoneDial, setPhoneDial] = useState("GH");
  const [phone, setPhone] = useState("");
  const [whatsappDial, setWhatsappDial] = useState("GH");
  const [whatsapp, setWhatsapp] = useState("");
  const [industry, setIndustry] = useState("");
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const bot = useBotGuard();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    if (!consent) {
      setStatus("error");
      setError("Please agree so we can email you about this masterclass.");
      return;
    }
    if (!industry) {
      setStatus("error");
      setError("Please choose an industry so we can shape the session.");
      return;
    }
    const phoneFull = phoneWithCode(phoneDial, phone);
    const whatsappFull = phoneWithCode(whatsappDial, whatsapp);
    if (!phoneFull) {
      setStatus("error");
      setError("Please enter your phone number.");
      return;
    }
    if (!whatsappFull) {
      setStatus("error");
      setError("Please enter your WhatsApp number.");
      return;
    }
    try {
      await postMasterclassInterest({
        name,
        email,
        phone: phoneFull,
        whatsapp: whatsappFull,
        industry,
        role: role || undefined,
        experience: experience || undefined,
        message: message || undefined,
        consent: true,
        ...bot.payload,
      });
      trackWaitlistSignup("masterclass");
      setStatus("success");
      setName("");
      setEmail("");
      setPhoneDial("GH");
      setPhone("");
      setWhatsappDial("GH");
      setWhatsapp("");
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
      <p className="mt-3 text-sm leading-6 text-slate">We’ll only use these details to update you about this session.</p>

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
        Email
        <input
          id="mc-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={fieldClass}
        />
      </label>

      <PhoneCodeField
        label="Phone"
        id="mc-phone"
        name="mc-phone"
        dialCode={phoneDial}
        number={phone}
        required
        onDialCodeChange={setPhoneDial}
        onNumberChange={setPhone}
      />

      <PhoneCodeField
        label="WhatsApp"
        id="mc-whatsapp"
        name="mc-whatsapp"
        dialCode={whatsappDial}
        number={whatsapp}
        required
        onDialCodeChange={setWhatsappDial}
        onNumberChange={setWhatsapp}
      />

      <label className="type-caption mt-5 block font-medium text-navy" htmlFor="mc-industry">
        Industry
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
        Role or company <span className="text-slate">(optional)</span>
        <input
          id="mc-role"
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
        What do you want to get from this? <span className="text-slate">(optional)</span>
        <textarea
          id="mc-message"
          rows={4}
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
