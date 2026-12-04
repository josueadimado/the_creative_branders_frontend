import { site } from "./site";

/** Short page on how the studio uses AI — French. */

export const responsibleAiFr = {
  seo: {
    title: "Comment nous utilisons l’IA",
    description: `Comment ${site.name} utilise les outils d’IA, et les règles qui s’appliquent aux données clients et aux réponses automatisées.`,
    path: "/responsible-ai",
  },
  kicker: "Mentions légales",
  title: "Comment nous utilisons l’IA",
  paragraphs: [
    "Nous utilisons des outils d’IA dans certains systèmes que nous construisons, comme des assistants de réservation téléphonique et des chatbots, et dans une partie de notre propre travail. Quelques règles s’appliquent à chaque fois.",
    "Vous restez propriétaire de vos données et de celles de vos clients. Nous configurons les services utilisés pour que les données ne servent pas à entraîner leurs modèles, et nous vous indiquons quels outils sont en jeu avant de les utiliser.",
    "Les assistants indiquent qu’ils sont automatisés et peuvent passer la main à un membre de l’équipe. Une personne relit tout ce qu’une IA produit avant un usage important.",
    `Pour une question sur un outil précis, écrivez à ${site.email}.`,
  ],
} as const;
