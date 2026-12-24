// Les pages « pôle » et « commune », et la navigation entre elles.

/* ---- Pages : pôle (…/pole-centre) et commune (…/pole-centre/cotonou) ---- */
const panel = document.getElementById("panel");

let POLES_PAR_CLE = {},
  ORDRE_POLES = [],
  pageActuelle = null,
  COUCHES = [];

const mapView = document.querySelector(".layout"),
  poleView = document.getElementById("polePage"),
  sub = document.getElementById("sub");

const TOUCH = !!(window.matchMedia && matchMedia("(hover: none)").matches);

const SUB_MAP = TOUCH ? "Touchez un pôle pour voir les cibles prioritaires associées." : sub.textContent,
  TITLE_MAP = document.title;

const adresseActuelle = () =>
  (PATHMODE
    ? decodeURIComponent(location.pathname.slice(BASE.length))
    : decodeURIComponent(location.hash.replace(/^#\/?/, ""))
  ).replace(/\/+$/, "");

const afficherAdresseActuelle = () => afficher(adresseActuelle());

// Change de page et met l’adresse à jour
function allerA(r) {
  afficher(r);
  try {
    if (PATHMODE) history.pushState(null, "", BASE + r);
    else location.hash = "/" + r;
  } catch (_) {}
}

// Affiche la carte, un pôle ou une commune selon l’adresse
function afficher(route) {
  const [clePole, cleCommune] = String(route).split("/"),
    pole = POLES_PAR_CLE[clePole];
  const communes = pole ? COMMUNES_BY_POLE[pole.name] || [] : [];
  const commune = pole && cleCommune ? communes.find((c) => slug(c) === cleCommune) : null;
  const key = pole ? (commune ? clePole + "/" + cleCommune : clePole) : "";
  if (key === pageActuelle) return;
  pageActuelle = key;
  if (!pole) {
    poleView.hidden = true;
    mapView.hidden = false;
    sub.textContent = SUB_MAP;
    document.title = TITLE_MAP;
    COUCHES.forEach((x) => x.layer.setStyle(x.base));
    ajusterCarte();
    return;
  }
  mapView.hidden = true;
  poleView.hidden = false;
  sub.textContent = "Cibles ODD prioritaires par pôle de développement";
  if (commune) return afficherCommune(clePole, pole, commune, key);
  document.title = pole.name + " – Cibles ODD prioritaires – APODD 2030";
  poleView.innerHTML =
    '<a class="back" href="' +
    lienVers("") +
    '" data-go="">← Retour à la carte</a>' +
    `<h2><span class="swatch" style="background:${pole.css}"></span>${esc(pole.name)}</h2>` +
    `<p class="lead">Ici, vous verrez les cibles ODD prioritaires du ${esc(pole.name)}. Découvrez les priorités locales de votre communauté et transformez-les en actions concrètes de développement local durable.</p>` +
    (communes.length
      ? `<p class="communes-txt">Le ${esc(pole.name)} regroupe ${communes.length} des 77 communes du Bénin :</p><ul class="cchips">${communes.map((c) => `<li><a class="com" href="${esc(lienVers(clePole + "/" + slug(c)))}" data-go="${clePole}/${slug(c)}" data-doc="${esc(c)}">${esc(c)}</a></li>`).join("")}</ul><p class="dlmsg" id="dlmsg" role="status" hidden></p>`
      : "") +
    `<p class="note">${REFORME}</p>`;
  window.scrollTo(0, 0);
  poleView.querySelectorAll("a.com").forEach((a, i) =>
    trouverDocument(pole.name, communes[i]).then((url) => {
      // document pas encore en ligne : bouton grisé
      if (url || pageActuelle !== key) return;
      a.classList.add("soon");
      a.removeAttribute("href");
      a.removeAttribute("data-go");
      a.setAttribute("aria-disabled", "true");
    }),
  );
}

/* Page d'une commune : le document est lisible dans la page ; le bouton rond le télécharge sous le nom
   « Cibles prioritaires pôle …, commune ….pdf » (le renommage fonctionne quand le PDF est hébergé sur le même site). */
function afficherCommune(clePole, pole, commune, key) {
  const adresse = adressesPossibles(pole.name, commune)[0],
    poleLow = pole.name.replace(/^Pôle/, "pôle");
  const fileName = `Cibles prioritaires ${poleLow}, commune ${commune}.pdf`;
  document.title = `Cibles prioritaires ${poleLow}, commune ${commune} – APODD 2030`;
  poleView.innerHTML =
    `<a class="back" href="${esc(lienVers(clePole))}" data-go="${clePole}">← ${esc(pole.name)}</a>` +
    `<h2><span class="swatch" style="background:${pole.css}"></span>${esc(commune)}</h2>` +
    `<p class="docbar"><a class="dlicon" id="dlicon" href="${esc(adresse)}" download="${esc(fileName)}" aria-label="Télécharger" title="Télécharger"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14"/></svg></a></p>` +
    `<div class="docview" id="docview" role="region" aria-label="Cibles prioritaires – ${esc(commune)}"><p class="hint">Chargement du document…</p></div>`;
  window.scrollTo(0, 0);
  const zone = document.getElementById("docview");
  trouverDocument(pole.name, commune).then((url) => {
    if (pageActuelle !== key) return;
    if (!url) {
      zone.innerHTML = `<p class="hint">Le document de ${esc(commune)} sera bientôt disponible.</p>`;
      document.getElementById("dlicon").hidden = true;
      return;
    }
    document.getElementById("dlicon").href = url;
    afficherPdf(url, zone, key).then((r) => {
      if (r === false && pageActuelle === key)
        zone.innerHTML = /^data:/.test(url)
          ? '<p class="hint">L’aperçu n’est pas disponible ici : utilisez le bouton de téléchargement.</p>'
          : `<iframe class="pdfview" src="${esc(url)}" title="${esc(fileName)}"></iframe><p class="hint">Si l’aperçu ne s’affiche pas, utilisez le bouton de téléchargement.</p>`;
    });
  });
}

window.addEventListener(PATHMODE ? "popstate" : "hashchange", afficherAdresseActuelle);
