import { useTranslation } from "react-i18next";
import Seo from "../components/Seo";
import { responsibleAi } from "../content/responsibleAi";
import { responsibleAiFr } from "../content/responsibleAi.fr";
import { studioEmail } from "../data/socials";

export default function ResponsibleAI() {
  const { i18n } = useTranslation();
  const isFr = i18n.language?.startsWith("fr");
  const copy = isFr ? responsibleAiFr : responsibleAi;

  return (
    <>
      <Seo {...copy.seo} />
      <section className="text-hero bg-navy">
        <div className="mx-auto max-w-6xl px-6">
          <p className="type-kicker text-signal">{copy.kicker}</p>
          <h1 className="type-h1 mt-5 text-white">{copy.title}</h1>
        </div>
      </section>
      <section className="bg-paper py-28 sm:py-36">
        <div className="mx-auto max-w-3xl space-y-6 px-6 type-body text-slate">
          {copy.paragraphs.map((paragraph) => (
            <p key={paragraph}>
              {paragraph.includes(studioEmail) ? (
                <>
                  {paragraph.split(studioEmail)[0]}
                  <a href={`mailto:${studioEmail}`} className="text-deep hover:text-deep-hover">
                    {studioEmail}
                  </a>
                  {paragraph.split(studioEmail)[1]}
                </>
              ) : (
                paragraph
              )}
            </p>
          ))}
        </div>
      </section>
    </>
  );
}
