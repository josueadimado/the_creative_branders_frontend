// Content to be reviewed by a qualified Ghanaian lawyer before wide promotion.
import { legalPlaceLines, site } from "./site";

/** Shown under the title. Change this when the terms text changes. */
const updated = "26 octobre 2026";

export const termsFr = {
  seo: {
    title: "Conditions",
    description: `Les conditions d’utilisation du site ${site.legalName}.`,
    path: "/terms",
  },
  kicker: "Mentions légales",
  title: "Conditions",
  updated,
  lede: "Ces conditions couvrent l’usage de ce site. Le travail de projet est couvert par la proposition que vous acceptez.",
  sections: [
    {
      title: "Qui nous sommes",
      paragraphs: [
        `Ce site est géré par ${site.legalName}, enregistré au ${site.jurisdiction} auprès de ${site.registrationAuthority}.`,
        ...legalPlaceLines("fr"),
      ],
    },
    {
      title: "Utilisation du site",
      paragraphs: [
        "Vous pouvez parcourir ce site et nous envoyer un message. Ne détournez pas les formulaires, n’essayez pas de casser le site, et n’envoyez pas les informations d’autrui sans leur permission.",
      ],
    },
    {
      title: "Devis et propositions",
      paragraphs: [
        "Un devis ou une proposition est une offre, pas un contrat. Le travail ne commence qu’après votre accord écrit sur une proposition. Cette proposition fixe le périmètre et le calendrier.",
      ],
    },
    {
      title: "Propriété intellectuelle",
      paragraphs: [
        `Les textes, le design et le code de ce site appartiennent à ${site.legalName}. Le travail créé pour un client est couvert par l’accord de ce projet.`,
      ],
    },
    {
      title: "Limitation de responsabilité",
      paragraphs: [
        "Nous ne sommes pas responsables des pertes liées à l’usage de ce site ou à l’appui sur des informations générales qui y figurent. La responsabilité pour un projet est définie dans l’accord de ce projet. Rien ici ne limite une responsabilité que le droit ghanéen nous interdit de limiter.",
      ],
    },
    {
      title: "Liens vers d’autres sites",
      paragraphs: [
        "Ce site renvoie vers d’autres sites, y compris les réseaux sociaux et WhatsApp. Ces sites ont leurs propres conditions. Nous n’en sommes pas responsables.",
      ],
    },
    {
      title: "Modifications",
      paragraphs: [
        "Nous pouvons mettre à jour ces conditions. La date en haut de cette page indique la dernière version.",
      ],
    },
    {
      title: "Droit applicable",
      paragraphs: [
        "Ces conditions sont régies par les lois de la République du Ghana. Les litiges relèvent des tribunaux d’Accra.",
      ],
    },
  ],
};
