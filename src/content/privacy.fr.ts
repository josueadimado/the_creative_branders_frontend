// Content to be reviewed by a qualified Ghanaian lawyer before wide promotion.
import { legalPlaceLines, site } from "./site";

/** Shown under the title. Change this when the policy text changes. */
const updated = "26 octobre 2026";

export const privacyFr = {
  seo: {
    title: "Politique de confidentialité",
    description: `Comment ${site.legalName} traite les informations que vous envoyez via ce site.`,
    path: "/privacy",
  },
  kicker: "Mentions légales",
  title: "Politique de confidentialité",
  updated,
  lede: `Cette page explique ce que ${site.legalName} collecte sur ce site et ce que nous en faisons.`,
  sections: [
    {
      title: "Qui nous sommes",
      paragraphs: [
        `${site.legalName} gère ce site. Nous sommes le responsable du traitement. Cela signifie que nous décidons pourquoi et comment ces informations sont utilisées. Nous sommes enregistrés au ${site.jurisdiction} auprès de ${site.registrationAuthority}.`,
        ...legalPlaceLines("fr"),
      ],
    },
    {
      title: "Ce que nous collectons",
      paragraphs: ["Nous collectons ce que vous choisissez de nous envoyer, et une note de votre choix de cookies."],
      items: [
        {
          label: "Brief de projet",
          text: "Votre nom, e-mail, WhatsApp ou téléphone, entreprise, pays, le service dont vous avez besoin, la fourchette de budget, le calendrier et votre message.",
        },
        {
          label: "Réservation",
          text: "Si vous réservez un appel avec nous, nous conservons les détails de cette réservation.",
        },
        {
          label: "Cookies et analytique",
          text: "Uniquement si vous acceptez les cookies analytiques. Cela peut inclure des détails techniques tels que les pages ouvertes sur notre site, les balises de campagne du lien utilisé, le type d’appareil et l’adresse IP, afin de comprendre comment les gens trouvent le studio.",
        },
        {
          label: "WhatsApp et e-mail",
          text: "Les messages que vous nous envoyez sur WhatsApp ou par e-mail.",
        },
      ],
    },
    {
      title: "Pourquoi nous les utilisons",
      paragraphs: [
        "Nous les utilisons pour répondre aux demandes, préparer des propositions, livrer des projets, améliorer le site lorsque vous autorisez l’analytique, et respecter nos obligations légales.",
      ],
    },
    {
      title: "Base légale",
      paragraphs: [
        "Selon la situation, nous nous appuyons sur votre consentement, sur des démarches précontractuelles, sur notre intérêt légitime à répondre aux personnes qui contactent le studio, ou sur une obligation légale.",
      ],
    },
    {
      title: "Avec qui nous les partageons",
      paragraphs: [
        "D’autres entreprises traitent une partie de ces informations pour nous. Nous ne vendons jamais vos données.",
      ],
      items: [
        { label: "Resend", text: "Envoie nos e-mails." },
        { label: "Notre hébergeur", text: "Héberge le site." },
        { label: "Google Analytics", text: "Uniquement si vous acceptez les cookies analytiques." },
        { label: "WhatsApp (Meta)", text: "Uniquement lorsque vous nous contactez sur WhatsApp." },
      ],
    },
    {
      title: "Transferts internationaux",
      paragraphs: [
        "Certaines de ces entreprises stockent des données hors du Ghana. Nous utilisons des prestataires avec des garanties appropriées. Les clients au Royaume-Uni et dans l’UE sont traités conformément aux principes du RGPD britannique et européen.",
      ],
    },
    {
      title: "Combien de temps nous les conservons",
      paragraphs: [
        "Les demandes qui ne deviennent pas des projets sont supprimées après 24 mois.",
        "Les dossiers clients sont conservés 6 ans pour des raisons fiscales et légales.",
      ],
    },
    {
      title: "Vos droits",
      paragraphs: [
        `Vous pouvez demander une copie de vos données, leur correction, leur suppression, vous opposer au traitement, vous opposer au marketing direct et retirer votre consentement. Écrivez à ${site.email}. Nous répondons sous 30 jours.`,
      ],
    },
    {
      title: "Réclamations",
      paragraphs: [
        "Vous pouvez déposer une plainte auprès de la Data Protection Commission du Ghana. Leur site est https://www.dataprotection.org.gh/.",
      ],
    },
    {
      title: "Sécurité",
      paragraphs: [
        "Les envois de formulaires sont stockés dans une base privée. Seules les personnes qui en ont besoin pour le travail du studio peuvent les ouvrir, et les e-mails que nous envoyons circulent sur une connexion chiffrée.",
      ],
    },
    {
      title: "Modifications de cette politique",
      paragraphs: [
        "Nous pouvons mettre à jour cette politique. La date en haut de cette page indique la dernière version.",
      ],
    },
  ],
};
