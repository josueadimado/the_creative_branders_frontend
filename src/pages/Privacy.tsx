import { useTranslation } from "react-i18next";
import LegalPage from "./LegalPage";
import { privacy } from "../content/privacy";
import { privacyFr } from "../content/privacy.fr";

/** The privacy policy. English and French bodies live in content/. */
export default function Privacy() {
  const { i18n } = useTranslation();
  const isFr = i18n.language?.startsWith("fr");
  return <LegalPage {...(isFr ? privacyFr : privacy)} />;
}
