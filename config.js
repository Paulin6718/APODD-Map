/* RÉGLAGES : adresses, documents, communes et couleurs. C’est le fichier à modifier. */
/* ================= CONFIGURATION ================= */
const NAME_FIELD = "Pôle_dév"; // champ du nom de pôle dans la table d'attributs

// Adresses des pages : "chemin" (Vercel, voir vercel.json) ou "hash" (hébergement sans réécriture).
// Les PDF sont à la racine du dépôt. Ajouter ici les noms qui diffèrent du nom de la commune.
// Pour un autre fichier ou un lien externe, ajouter une ligne dans DOCS_COMMUNES.
const ROUTAGE = "chemin";
const DOC_FOLDER = "";
const DOC_MODELE = "cible_{commune}.pdf"; // façon de nommer les documents ; {commune} est remplacé par le nom de la commune
const DOCS_COMMUNES = {
  "Boukombé": "cible_Boukoumbé.pdf",
  "Bembèrèkè": "cible_Bemberekè.pdf",
  "Dassa-Zoumè": "cible_Dassa_Zounmè.pdf",
  "Klouékanmè": "cible_Klouékamey.pdf",
  "Za-Kpota": "cible_Zakpota.pdf",
  "Akpro-Missérété": "cible_Akpro Misserété.pdf",
  // "Kétou": "C:/Users/PC2/Downloads/cible_Kétou.pdf",
  // "Zagnanado": "c:\Users\PC2\Downloads\cible_Zagnanado.pdf",
  // "N'dali": "c:\Users\PC2\Downloads\cible_N'dali.pdf",
  // "Cotonou": "https://apodd2030.org/wp-content/uploads/2026/12/cotonou.pdf",
};
/* Documents intégrés dans la page : { "Commune": "data:application/pdf;base64,…" }. Rempli seulement dans la version autonome
   (pour que l'aperçu fonctionne même si la page est ouverte hors du site). Le fichier du site, s'il existe, est utilisé en priorité. */
const DOCS_INTEGRES = {};
const POLES_CONFIG = {
  "Pôle Nord-Ouest": { lien: "" },
  "Pôle Nord-Est": { lien: "" },
  "Pôle Centre": { lien: "" },
  "Pôle Sud-Ouest": { lien: "" },
  "Pôle Sud-Est": { lien: "" },
  "Pôle Grand Nokoué": { lien: "" },
};

/* Graduations du cadre [degrés, minutes] (secondes = 0) */
const LON_TICKS = [
  [0, 50],
  [1, 52],
  [2, 54],
  [3, 56],
];
const LAT_TICKS = [
  [6, 36],
  [7, 39],
  [8, 42],
  [9, 45],
  [10, 48],
  [11, 51],
];

/* Pays limitrophes : [nom, latitude, longitude, classe]. Écart identique (≈ 0,34°) à la frontière de chaque côté. */
const NEIGHBOURS = [
  ["Niger", 12.2, 3.84, ""],
  ["Burkina-<br>Faso", 11.85, 0.945, ""],
];

/* Communes de chaque pôle (réforme adoptée en Conseil des ministres le 7 octobre 2026).
   Clé = nom du pôle EXACTEMENT comme dans le GeoJSON. */
const COMMUNES_BY_POLE = {
  "Pôle Nord-Ouest": [
    "Boukombé",
    "Cobly",
    "Kérou",
    "Kouandé",
    "Matéri",
    "Natitingou",
    "Péhunco",
    "Tanguiéta",
    "Toucountouna",
    "Bassila",
    "Copargo",
    "Djougou",
    "Ouaké",
  ],
  "Pôle Nord-Est": [
    "Banikoara",
    "Gogounou",
    "Kandi",
    "Karimama",
    "Malanville",
    "Ségbana",
    "Bembèrèkè",
    "Kalalé",
    "N'Dali",
    "Nikki",
    "Parakou",
    "Pèrèrè",
    "Sinendé",
    "Tchaourou",
  ],
  "Pôle Centre": [
    "Bantè",
    "Dassa-Zoumè",
    "Glazoué",
    "Ouèssè",
    "Savalou",
    "Savè",
    "Abomey",
    "Agbangnizoun",
    "Bohicon",
    "Covè",
    "Djidja",
    "Ouinhi",
    "Za-Kpota",
    "Zagnanado",
    "Zogbodomey",
  ],
  "Pôle Sud-Est": [
    "Adja-Ouèrè",
    "Ifangni",
    "Kétou",
    "Pobè",
    "Sakété",
    "Adjarra",
    "Adjohoun",
    "Aguégués",
    "Akpro-Missérété",
    "Avrankou",
    "Bonou",
    "Dangbo",
  ],
  "Pôle Sud-Ouest": [
    "Athiémé",
    "Bopa",
    "Comè",
    "Grand-Popo",
    "Houéyogbé",
    "Lokossa",
    "Aplahoué",
    "Djakotomey",
    "Dogbo",
    "Klouékanmè",
    "Lalo",
    "Toviklin",
    "Allada",
    "Kpomassè",
    "Sô-Ava",
    "Toffo",
    "Tori-Bossito",
    "Zè",
  ],
  "Pôle Grand Nokoué": ["Cotonou", "Abomey-Calavi", "Ouidah", "Porto-Novo", "Sèmè-Kpodji"],
};
const REFORME =
  "Adoptée en Conseil des ministres le 7 octobre 2026, la réforme du développement territorial répartit les 77 communes du Bénin en 6 pôles de développement afin de structurer les investissements, l’industrialisation et la valorisation des ressources locales.";

/* Symbologie bleu dégradé de chaqure pole */
const BLUE_BY_POLE = {
  "Pôle Nord-Ouest": 36,
  "Pôle Nord-Est": 58,
  "Pôle Centre": 82,
  "Pôle Sud-Ouest": 48,
  "Pôle Sud-Est": 70,
  "Pôle Grand Nokoué": 24,
};
/* ================================================= */
