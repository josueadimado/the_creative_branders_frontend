import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { track } from "../lib/analytics";
import { useInsightsMenu } from "../content/contentDesk";
import { site } from "../content/site";
import { localeFromPath, localizedPath } from "../i18n/locale";
import { useDisplayLocation } from "./DisplayLocation";
import LanguageSwitcher from "./LanguageSwitcher";
import { LocaleLink, LocaleNavLink } from "./LocaleLink";
import Logo from "./Logo";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useDisplayLocation();
  const { t } = useTranslation(["nav", "cta", "common"]);
  const showInsights = useInsightsMenu();
  const locale = localeFromPath(pathname);
  const homePath = localizedPath("/", locale);

  const links = [
    { to: "/#services", label: t("nav:services") },
    { to: "/work", label: t("nav:work") },
    { to: "/about", label: t("nav:about") },
    ...(site.masterclass.launched ? [{ to: "/ai-masterclass", label: t("nav:masterclass") }] : []),
    ...(showInsights ? [{ to: "/insights", label: t("nav:insights") }] : []),
  ];

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (pathname === "/" || pathname === "/fr") return null;

  // The open menu is drawn on the page body (not inside this bar). The bar uses a
  // frosted look (see-through navy + blur). That frost traps a nested fullscreen
  // menu and makes page text show through — so the menu must live outside it.
  // Drawn on document.body so the frosted header cannot make it see-through.
  // Close control lives inside this layer — the sticky bar sits under the portal.
  const mobileMenu =
    open && typeof document !== "undefined"
      ? createPortal(
          <nav
            className="fixed inset-0 z-[60] flex flex-col bg-navy lg:hidden"
            aria-label={t("common:mobileNav")}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] px-6 py-4">
              <LocaleLink to="/" className="inline-flex shrink-0" onClick={() => setOpen(false)}>
                <Logo variant="dark" />
              </LocaleLink>
              <div className="flex items-center gap-3">
                <LanguageSwitcher tone="dark" />
                <button
                  type="button"
                  className="relative text-white"
                  aria-label={t("common:closeMenu")}
                  onClick={() => setOpen(false)}
                >
                  <span className="block h-px w-6 translate-y-[5px] rotate-45 bg-white" />
                  <span className="mt-2 block h-px w-6 opacity-0 bg-white" />
                  <span className="mt-2 block h-px w-6 -translate-y-[13px] -rotate-45 bg-white" />
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col px-6 pb-12 pt-10">
              <div className="flex flex-1 flex-col gap-8">
                {links.map((link) =>
                  link.to.includes("#") ? (
                    <LocaleLink
                      key={link.to}
                      to={link.to}
                      onClick={() => setOpen(false)}
                      className="type-display text-white"
                    >
                      {link.label}
                    </LocaleLink>
                  ) : (
                    <LocaleNavLink
                      key={link.to}
                      to={link.to}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) => `type-display ${isActive ? "text-signal" : "text-white"}`}
                    >
                      {link.label}
                    </LocaleNavLink>
                  ),
                )}
              </div>
              <LocaleLink
                to="/contact"
                onClick={() => {
                  setOpen(false);
                  track("start_project_click", { location: "navbar" });
                }}
                className="btn btn-primary"
              >
                {t("cta:project")}
              </LocaleLink>
              <LocaleLink to={homePath} className="sr-only">
                home
              </LocaleLink>
            </div>
          </nav>,
          document.body,
        )
      : null;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-navy/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <LocaleLink to="/" className="inline-flex shrink-0" onClick={() => setOpen(false)}>
            <Logo variant="dark" />
          </LocaleLink>

          <nav className="hidden items-center gap-10 lg:flex" aria-label={t("common:primaryNav")}>
            {links.map((link) =>
              link.to.includes("#") ? (
                <LocaleLink
                  key={link.to}
                  to={link.to}
                  className="text-[15px] font-medium tracking-normal text-white/70 transition-colors duration-300 hover:text-white"
                >
                  {link.label}
                </LocaleLink>
              ) : (
                <LocaleNavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `text-[15px] font-medium tracking-normal transition-colors duration-300 ${
                      isActive ? "text-signal" : "text-white/70 hover:text-white"
                    }`
                  }
                >
                  {link.label}
                </LocaleNavLink>
              ),
            )}
            <LanguageSwitcher tone="dark" />
            <LocaleLink
              to="/contact"
              className="btn btn-primary !px-5 !py-2"
              onClick={() => track("start_project_click", { location: "navbar" })}
            >
              {t("cta:project")}
            </LocaleLink>
          </nav>

          <div className="flex items-center gap-3 lg:hidden">
            <LanguageSwitcher tone="dark" />
            <button
              type="button"
              className="relative text-white"
              aria-expanded={open}
              aria-label={t("common:openMenu")}
              onClick={() => setOpen(true)}
            >
              <span className="block h-px w-6 bg-white" />
              <span className="mt-2 block h-px w-6 bg-white" />
              <span className="mt-2 block h-px w-6 bg-white" />
            </button>
          </div>
        </div>
      </header>
      {mobileMenu}
    </>
  );
}
