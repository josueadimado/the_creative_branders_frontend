import { useTranslation } from "react-i18next";
import LegalPage from "./LegalPage";
import { terms } from "../content/terms";
import { termsFr } from "../content/terms.fr";

/** Website terms. English and French bodies live in content/. */
export default function Terms() {
  const { i18n } = useTranslation();
  const isFr = i18n.language?.startsWith("fr");
  return <LegalPage {...(isFr ? termsFr : terms)} />;
}
