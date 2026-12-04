// Content to be reviewed by a qualified Ghanaian lawyer before wide promotion.
import { site } from "./site";

/** Shown under the title. Change this when the cookie text changes. */
const updated = "26 octobre 2026";

export const cookiesFr = {
  seo: {
    title: "Cookies",
    description: "Comment ce site utilise les cookies nécessaires et analytiques, et comment modifier votre choix.",
    path: "/cookies",
  },
  kicker: "Mentions légales",
  title: "Cookies",
  updated,
  lede: "Un cookie est un petit fichier enregistré sur votre appareil. Nous demandons votre accord avant d’utiliser ceux qui ne sont pas nécessaires au fonctionnement du site.",
  sections: [
    {
      title: "Nécessaires",
      paragraphs: [
        "Ils mémorisent le choix de cookies que vous faites, pour que nous ne le redemandions pas à chaque page. Nous les déposons. Ils durent environ six mois.",
      ],
    },
    {
      title: "Analytique",
      paragraphs: [
        "Ils nous indiquent quelles pages sont consultées. Google Analytics les dépose, et seulement après que vous avez choisi Accepter. Si vous choisissez Refuser, ce script reste désactivé et nous supprimons les cookies analytiques stockés pour ce site. Google décide de la durée de ses propres cookies.",
      ],
    },
    {
      title: "Marketing",
      paragraphs: [
        "Nous ne déposons pas encore de cookies marketing. Si nous en ajoutons plus tard, ils ne se chargeront qu’après votre autorisation, et cette page nommera le prestataire et leur durée.",
      ],
    },
    {
      title: "Comment modifier votre choix",
      paragraphs: [
        "Utilisez Paramètres des cookies pour choisir à nouveau. Le même contrôle se trouve dans le pied de page lorsque l’analytique est activée.",
        `Questions : écrivez à ${site.email}.`,
      ],
    },
  ],
};
