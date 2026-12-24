// Petites fonctions utiles partout : texte, adresses, noms de fichiers.

/* FONCTIONNEMENT : carte, navigation et lecture des PDF. Charger après config.js et geo.js. */
const slug = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );

/* Adresses : base du site, mode « chemin » (…/pole-x/commune) ou « hash » (…/index.html#/pole-x/commune) */
const PATHMODE = ROUTAGE === "chemin" && /^https?:$/.test(location.protocol);

const BASE = PATHMODE ? location.pathname.replace(/pole-[^/]*(\/[^/]*)?\/?$/, "").replace(/[^/]*$/, "") : "";

const adresseComplete = (u) => (/^(https?:)?\/\/|^\//.test(u) ? u : BASE + u);

const lienVers = (r) => (PATHMODE ? BASE + r : "#/" + r);

// Nom de commune sans accents, pour le nom du PDF
const nomDeFichier = (c) =>
  c
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .trim()
    .replace(/\s+/g, "-");
