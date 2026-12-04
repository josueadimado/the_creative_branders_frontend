import { useTranslation } from "react-i18next";
import LegalPage from "./LegalPage";
import { cookies } from "../content/cookies";
import { cookiesFr } from "../content/cookies.fr";

/** Cookie policy. English and French bodies live in content/. */
export default function Cookies() {
  const { i18n } = useTranslation();
  const isFr = i18n.language?.startsWith("fr");
  return <LegalPage {...(isFr ? cookiesFr : cookies)} />;
}
