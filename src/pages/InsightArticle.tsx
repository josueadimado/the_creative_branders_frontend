import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ArticleBody from "../components/ArticleBody";
import CtaBand from "../components/CtaBand";
import { LocaleLink } from "../components/LocaleLink";
import Seo from "../components/Seo";
import { useInsightsMenu, useNote, useNotes } from "../content/contentDesk";
import { formatInsightDate } from "../content/insights";
import NotFound from "./NotFound";

export default function InsightArticle() {
  const { t, i18n } = useTranslation(["insights", "work"]);
  const isFr = i18n.language?.startsWith("fr");
  const { slug } = useParams();
  const article = useNote(slug);
  const listed = useInsightsMenu() && useNotes().some((note) => note.slug === slug);
  if (!article) return <NotFound />;

  return (
    <>
      <Seo
        title={article.title}
        description={article.description}
        path={`/insights/${article.slug}`}
        index={listed}
      />
      <article>
        <header className="text-hero bg-navy">
          <div className="mx-auto max-w-3xl px-6">
            <p className="type-kicker text-signal">
              <LocaleLink to="/insights" className="hover:text-white">
                {t("back")}
              </LocaleLink>
            </p>
            <h1 className="type-h1 mt-5 text-white">{article.title}</h1>
            <p className="type-caption mt-8 flex flex-wrap gap-x-3 text-white/70">
              <span>
                {isFr ? t(`work:family_${article.family.replace(/-/g, "_")}`) : article.familyLabel}
              </span>
              <span>{formatInsightDate(article.date, isFr ? "fr" : "en")}</span>
              <span>
                {article.minutes} {t("minRead")}
              </span>
            </p>
          </div>
        </header>
        <div className="bg-paper py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-6">
            <ArticleBody body={article.body} />
          </div>
        </div>
      </article>
      <CtaBand />
    </>
  );
}
