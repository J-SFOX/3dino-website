/**
 * Site copy that is not stored in the database. First drafts: rewrite freely.
 * Product texts (descriptions, specs, photos) are edited from /admin instead.
 */

export const WHY_3DINO = [
  {
    title: "Livraison rapide",
    text: "Les modèles en stock sont livrés en 24–48h. Les autres sont commandés pour vous, avec un suivi à chaque étape.",
    icon: "truck",
  },
  {
    title: "Installée chez vous",
    text: "On monte la machine, on la calibre et on lance votre première impression ensemble.",
    icon: "wrench",
  },
  {
    title: "Paiement à la livraison",
    text: "Vous payez à la réception, après avoir vu l'imprimante fonctionner devant vous.",
    icon: "cash",
  },
  {
    title: "Support sur WhatsApp",
    text: "Une question, un problème d'impression ? On vous répond, avant et après l'achat.",
    icon: "chat",
  },
] as const;

export const HOW_IT_WORKS = [
  { step: "1", title: "Vous commandez", text: "En ligne en 1 minute, ou directement sur WhatsApp." },
  { step: "2", title: "On confirme", text: "On vous appelle dans l'heure pour valider le modèle, l'adresse et le jour." },
  { step: "3", title: "On livre et on installe", text: "Montage, calibration et première impression ensemble." },
  { step: "4", title: "Vous payez", text: "À la réception, une fois la machine testée." },
];

export const USE_CASES = [
  { title: "Étudiants", text: "Maquettes, prototypes et projets de fin d'études sans payer chaque impression." },
  { title: "Créateurs & vendeurs", text: "Produisez vos propres objets, pièces et accessoires à vendre." },
  { title: "Maison & loisirs", text: "Pièces de rechange, rangements, déco, jouets, cosplay..." },
  { title: "Enseignants & écoles", text: "Montrez la fabrication numérique à vos élèves, concrètement." },
];

export const FAQ = [
  {
    q: "Comment se passe le paiement ?",
    a: "Pour les modèles en stock, vous payez à la livraison, après avoir vu la machine fonctionner. Pour les modèles sur commande, un acompte de 50% est demandé avant la commande, et le reste à la livraison.",
  },
  {
    q: "Combien de temps pour être livré ?",
    a: "24–48h pour les modèles en stock. 7–14 jours pour les modèles sur commande, avec des nouvelles à chaque étape.",
  },
  {
    q: "Je suis débutant, c'est fait pour moi ?",
    a: "Oui. On vous aide à choisir le bon modèle, on l'installe chez vous et on lance la première impression avec vous. Ensuite, on reste disponibles sur WhatsApp.",
  },
  {
    q: "Quelle est la garantie ?",
    a: "Les défauts de fabrication sont couverts par la garantie de la marque, et on s'occupe des démarches pour vous. Les dommages causés par une mauvaise utilisation ne sont pas couverts.",
  },
  {
    q: "Vous livrez dans quelles villes ?",
    a: "Casablanca et environs avec installation sur place. Pour les autres villes, contactez-nous sur WhatsApp : on vous propose la meilleure solution.",
  },
  {
    q: "Les machines sont-elles neuves et originales ?",
    a: "Oui, 100% neuves et achetées auprès des boutiques officielles Bambu Lab et Creality.",
  },
  {
    q: "Quel filament utiliser ?",
    a: "Pour commencer, le PLA : facile, peu cher et sans odeur forte. On vous conseille selon vos projets.",
  },
];
