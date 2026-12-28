// La carte : couleurs, flèche nord, échelle, graduations et mise en page.

function nomDuPole(p, i) {
  if (p[NAME_FIELD] != null) return String(p[NAME_FIELD]);
  const k = Object.keys(p).find((k) =>
    ["nom", "name", "pole", "pôle", "libelle", "label"].includes(k.toLowerCase()),
  );
  return k ? String(p[k]) : "Pôle " + (i + 1);
}

function couleurDuPole(name, i, n) {
  let v = BLUE_BY_POLE[name];
  if (v === undefined) v = n === 1 ? 55 : Math.round(84 - (58 * i) / (n - 1));
  if (typeof v === "number")
    return {
      css: `hsl(210,72%,${v}%)`,
      dark: v < 55,
    };
  const h = v.replace("#", ""),
    r = parseInt(h.substr(0, 2), 16),
    g = parseInt(h.substr(2, 2), 16),
    b = parseInt(h.substr(4, 2), 16);
  return {
    css: v,
    dark: 0.299 * r + 0.587 * g + 0.114 * b < 140,
  };
}

/* ---- Carte (affichage fixe, comme une planche cartographique) ---- */
const map = L.map("map", {
  zoomControl: false,
  attributionControl: false,
  zoomSnap: 0,
  dragging: false,
  touchZoom: false,
  scrollWheelZoom: false,
  doubleClickZoom: false,
  boxZoom: false,
  keyboard: false,
});

const sheet = document.getElementById("sheet"),
  frame = document.getElementById("frame"),
  mapEl = document.getElementById("map"),
  credits = document.querySelector(".credits");

const flecheNord = L.control({
  position: "topleft",
});

flecheNord.onAdd = () => {
  const d = L.DomUtil.create("div", "north");
  d.innerHTML =
    '<div>N</div><svg width="16" height="26" viewBox="0 0 22 34" aria-hidden="true"><path d="M11 1 L20 32 L11 25 L2 32 Z" fill="#000"/><path d="M11 1 L11 25 L2 32 Z" fill="#fff" stroke="#000" stroke-width="1.4"/></svg>';
  return d;
};

flecheNord.addTo(map);

/* Barre d'échelle en km : 0, repère au milieu, fin — placée à droite */
let sbBar, sbLab;

const echelle = L.control({
  position: "bottomright",
});

echelle.onAdd = () => {
  const d = L.DomUtil.create("div", "scalebar");
  d.innerHTML =
    '<div class="sb-bar"><i></i><i></i></div><div class="sb-lab"><span></span><span></span><span></span></div>';
  sbBar = d.querySelector(".sb-bar");
  sbLab = d.querySelectorAll(".sb-lab span");
  return d;
};

echelle.addTo(map);

// Recalcule la barre d’échelle
function majEchelle() {
  if (!sbBar) return;
  const y = map.getSize().y / 2,
    kmPerPx =
      map.distance(map.containerPointToLatLng([20, y]), map.containerPointToLatLng([120, y])) / 100000;
  const etroit = window.matchMedia("(max-width: 600px)").matches,
    largeurMax = etroit ? Math.min(92, Math.max(72, map.getSize().x * 0.26)) : 105;
  let D = 5;
  [5, 10, 20, 25, 50, 100, 200, 250, 500].forEach((n) => {
    if (n / kmPerPx <= largeurMax) D = n;
  });
  const w = Math.round(D / kmPerPx);
  sbBar.style.width = w + "px";
  sbBar.parentNode.querySelector(".sb-lab").style.width = w + "px";
  [
    [0, "0"],
    [w / 2, String(D / 2)],
    [w, D + " Km"],
  ].forEach(([x, t], i) => {
    sbLab[i].style.left = x + "px";
    sbLab[i].style.transform = i === 0 ? "none" : i === 2 ? "translateX(-100%)" : "translateX(-50%)";
    sbLab[i].textContent = t;
  });
}

const etiquettePays = (n, la, lo, c) =>
  L.marker([la, lo], {
    interactive: false,
    keyboard: false,
    icon: L.divIcon({
      className: "",
      html: `<div class="country ${c}">${n}</div>`,
      iconSize: [0, 0],
    }),
  }).addTo(map);

NEIGHBOURS.forEach(([n, la, lo, c]) => etiquettePays(n, la, lo, c));

const togo = etiquettePays("Togo", 8.3, 1.2, ""),
  nigeria = etiquettePays("Nigeria", 8.3, 3.2, "");

const etiquetteOcean = etiquettePays("Océan Atlantique", 5.9, 2.3, "sea");

/* recentré dans la marge du bas à chaque mise en page */

/* Graduations en degrés-minutes-secondes (E / N) */
const formatDegres = (d, m, dir) => `${d}°${m}'0" ${dir}`;

function dessinerGraduations() {
  const taille = map.getSize(),
    centre = map.getCenter(),
    etroit = window.matchMedia("(max-width: 600px)").matches,
    horizontales = [],
    verticales = [];
  LON_TICKS.forEach(([d, m]) => {
    const x = map.latLngToContainerPoint([centre.lat, d + m / 60]).x;
    if (etroit ? x > 34 && x < taille.x - 34 : x > 12 && x < taille.x - 12)
      horizontales.push(`<span style="left:${x}px">${formatDegres(d, m, "E")}</span>`);
  });
  LAT_TICKS.forEach(([d, m]) => {
    const y = map.latLngToContainerPoint([d + m / 60, centre.lng]).y;
    if (y > 12 && y < taille.y - 12)
      verticales.push(`<span style="top:${y}px">${formatDegres(d, m, "N")}</span>`);
  });
  tTop.innerHTML = horizontales.join("");
  tBottom.innerHTML = horizontales.join("");
  tLeft.innerHTML = etroit ? "" : verticales.join("");
  tRight.innerHTML = etroit ? "" : verticales.join("");
}

/* Le cadre épouse la forme du Bénin : même marge (8 % de la hauteur) sur les quatre côtés */
let limitesBenin = null,
  proportionBenin = 0.49;

// Le cadre suit la forme du Bénin et la taille de l’écran
function ajusterCarte() {
  if (!limitesBenin) return;
  const ratio = 0.84 * proportionBenin + 0.16; // largeur du cadre = hauteur × k
  const avail = Math.max(230, sheet.clientWidth - 80);
  const hdr = document.querySelector("header").offsetHeight,
    wide = window.innerWidth >= 820;
  const hMax = Math.min(860, Math.max(window.innerHeight - hdr - 100, wide ? 640 : 480)); // carte entière visible à l'écran
  const hauteur = Math.round(Math.max(380, Math.min(avail / ratio, hMax)));
  const pad = Math.round(0.08 * hauteur);
  const largeurCadre = Math.round(hauteur * ratio);
  mapEl.style.height = hauteur + "px";
  frame.style.width = largeurCadre + "px";
  credits.style.fontSize = (
    window.matchMedia("(max-width: 600px)").matches
      ? Math.max(9, Math.min(11, largeurCadre * 0.022))
      : Math.max(8, Math.min(12, largeurCadre / 38))
  ).toFixed(1) + "px";
  map.invalidateSize({
    animate: false,
  });
  map.fitBounds(limitesBenin, {
    padding: [pad, pad],
    animate: false,
  });
  etiquetteOcean.setLatLng(map.containerPointToLatLng([largeurCadre / 2, hauteur - pad / 2]));
  /* Togo (ouest) et Nigeria (est) : même écart, en pixels, avec la limite administrative, à la même hauteur */
  const versPixels = (la, lo) => map.latLngToContainerPoint([la, lo]),
    gapPx = 0.34 * (versPixels(8.3, 2).x - versPixels(8.3, 1).x);
  const largeurDe = (m) => (m._icon && m._icon.firstChild ? m._icon.firstChild.offsetWidth : 30);
  togo.setLatLng(
    map.containerPointToLatLng([
      versPixels(8.3, 1.626).x - gapPx - largeurDe(togo) / 2,
      versPixels(8.3, 2).y,
    ]),
  );
  nigeria.setLatLng(
    map.containerPointToLatLng([
      versPixels(8.3, 2.706).x + gapPx + largeurDe(nigeria) / 2,
      versPixels(8.3, 2).y,
    ]),
  );
  dessinerGraduations();
  majEchelle();
}

let lastW = window.innerWidth,
  lastH = window.innerHeight,
  rt;

window.addEventListener("resize", () => {
  clearTimeout(rt);
  rt = setTimeout(() => {
    if (mapView.hidden) return;
    const w = window.innerWidth,
      h = window.innerHeight;
    if (Math.abs(w - lastW) > 2 || Math.abs(h - lastH) > 120) {
      lastW = w;
      lastH = h;
      ajusterCarte();
    } // ignore les petits changements de hauteur (barre d'adresse mobile)
  }, 150);
});
