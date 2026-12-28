// Les PDF des communes : où les trouver et comment les afficher.

/* Liens possibles du document d'une commune : dossier du pôle ou racine du site, selon la configuration. */
const adressesPossibles = (pole, commune) => {
  if (DOCS_COMMUNES[commune]) return [adresseComplete(DOCS_COMMUNES[commune])];
  const dir = adresseComplete(
      DOC_FOLDER ? DOC_FOLDER + slug(pole) + "/" : "",
    ),
    noms = new Set([nomDeFichier(commune), commune]);
  [...noms].forEach((nom) => {
    noms.add(nom.toLowerCase());
    noms.add(nom.charAt(0).toUpperCase() + nom.slice(1).toLowerCase());
    noms.add(nom.replace(/-/g, " "));
    noms.add(nom.replace(/-/g, "_"));
    noms.add(nom.replace(/-/g, ""));
  });
  const fichiers = new Set();
  noms.forEach((nom) => {
    fichiers.add(DOC_MODELE.replace("{commune}", nom));
    fichiers.add(DOC_MODELE.replace("{commune}", nom).replace(/^cible_/, "Cible_"));
  });
  return [...fichiers].map((nom) => dir + encodeURIComponent(nom));
};

// Donne le lien du PDF, ou false s’il manque
const trouverDocument = (pole, c) => {
  const integre = DOCS_INTEGRES[c];
  if (integre && !/^https?:$/.test(location.protocol)) return Promise.resolve(integre); // page ouverte hors site (fichier local, aperçu) : document intégré
  if (DOCS_COMMUNES[c]) return Promise.resolve(adresseComplete(DOCS_COMMUNES[c]));
  const liste = adressesPossibles(pole, c),
    next = (i) =>
      i >= liste.length
        ? Promise.resolve(integre || false)
        : fichierExiste(liste[i]).then((ok) => (ok === false ? next(i + 1) : liste[i]));
  return next(0);
};

/* Vérifie qu'un document du site existe (si on peut le savoir). null = impossible à vérifier (lien externe, fichier local). */
function fichierExiste(url) {
  if (!/^https?:$/.test(location.protocol)) return Promise.resolve(null);
  let adresse;
  try {
    adresse = new URL(url, location.href);
  } catch (_) {
    return Promise.resolve(null);
  }
  if (adresse.origin !== location.origin) return Promise.resolve(null);
  return fetch(adresse.href, {
    method: "HEAD",
  })
    .then((r) => r.ok && !/text\/html/i.test(r.headers.get("content-type") || ""))
    .catch(() => null);
}

/* Lecture du PDF dans la page (pdf.js), sur téléphone comme sur ordinateur. */
const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";

let pdfjsPromise;

function chargerPdfJs() {
  if (!pdfjsPromise)
    pdfjsPromise = new Promise((res, rej) => {
      const script = document.createElement("script");
      script.src = PDFJS + "pdf.min.js";
      script.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js";
        res(window.pdfjsLib);
      };
      script.onerror = () => {
        pdfjsPromise = null;
        rej(new Error("pdf.js"));
      };
      document.head.appendChild(script);
    });
  return pdfjsPromise;
}

// Dessine chaque page du PDF dans la zone
async function afficherPdf(url, box, key) {
  try {
    const src = /^data:/.test(url)
      ? {
          data: Uint8Array.from(atob(url.split(",")[1]), (ch) => ch.charCodeAt(0)),
        }
      : url;
    const pdfjs = await chargerPdfJs(),
      pdf = await pdfjs.getDocument(src).promise;
    if (pageActuelle !== key) return;
    box.textContent = "";
    const width = box.clientWidth - 18,
      dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      if (pageActuelle !== key) return;
      const vue = page.getViewport({
        scale:
          (width /
            page.getViewport({
              scale: 1,
            }).width) *
          dpr,
      });
      const toile = document.createElement("canvas");
      toile.width = Math.round(vue.width);
      toile.height = Math.round(vue.height);
      toile.setAttribute("role", "img");
      toile.setAttribute("aria-label", "Page " + i + " sur " + pdf.numPages);
      box.appendChild(toile);
      await page.render({
        canvasContext: toile.getContext("2d"),
        viewport: vue,
      }).promise;
    }
    return true;
  } catch (_) {
    return false;
  }
}

document.addEventListener("click", (e) => {
  const soon = e.target.closest && e.target.closest("a.com.soon");
  if (soon) {
    const m = document.getElementById("dlmsg");
    m.textContent = "Le document de " + soon.dataset.doc + " sera bientôt disponible.";
    m.hidden = false;
    return;
  }
  const a = e.target.closest && e.target.closest("[data-go]");
  if (a && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button)) {
    e.preventDefault();
    allerA(a.getAttribute("data-go"));
  }
});
