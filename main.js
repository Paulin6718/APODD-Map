// Démarrage : on dessine les pôles sur la carte.

/* ---- Pôles ---- */
function activerClavier(sub, name, open, layer, base) {
  /* Tab pour parcourir les pôles, Entrée pour ouvrir */
  const el = sub._path;
  if (!el) return;
  el.setAttribute("tabindex", "0");
  el.setAttribute("role", "link");
  el.setAttribute("aria-label", name + " : ouvrir la fiche");
  el.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      open();
    }
  });
  el.addEventListener("focus", () =>
    layer.setStyle({
      weight: 3,
      fillOpacity: 0.85,
    }),
  );
  el.addEventListener("blur", () => layer.setStyle(base));
}

// Ajoute les six pôles sur la carte
function dessinerPoles(geo) {
  const feats = geo.features || [],
    items = [],
    group = L.featureGroup();
  feats.forEach((f, i) => {
    const proprietes = f.properties || {},
      name = nomDuPole(proprietes, i),
      couleur = couleurDuPole(name, i, feats.length),
      key = slug(name);
    const base = {
      color: "#0b2a3d",
      weight: 1.3,
      fillColor: couleur.css,
      fillOpacity: 1,
    };
    const layer = L.geoJSON(f, {
      style: base,
    }).addTo(map);
    group.addLayer(layer);
    layer.bindTooltip(esc(name).replace(/ /g, "<br>"), {
      permanent: true,
      interactive: true,
      direction: "center",
      className: "pole-label " + (couleur.dark ? "on-dark" : "on-light"),
    });
    const open = () => {
      const u = (POLES_CONFIG[name] || {}).lien;
      if (u) window.open(u, "_blank", "noopener");
      else allerA(key);
    };
    layer.on({
      click: open,
      mouseover: () =>
        layer.setStyle({
          weight: 3,
          fillOpacity: 0.85,
        }),
      mouseout: () => layer.setStyle(base),
    });
    layer.getTooltip().on("click", open); // toucher le nom du pôle fonctionne aussi (utile pour le petit Grand Nokoué)
    layer.eachLayer((sub) => {
      const k = () => activerClavier(sub, name, open, layer, base);
      sub._path ? k() : sub.on("add", k);
    });
    COUCHES.push({
      layer,
      base,
    });
    items.push({
      name,
      css: couleur.css,
      key,
    });
    POLES_PAR_CLE[key] = {
      name,
      css: couleur.css,
    };
    ORDRE_POLES.push(key);
  });
  limitesBenin = group.getBounds();
  const projeter = (ll) => L.CRS.EPSG3857.project(ll),
    sudOuest = projeter(limitesBenin.getSouthWest()),
    nordEst = projeter(limitesBenin.getNorthEast());
  proportionBenin = (nordEst.x - sudOuest.x) / (nordEst.y - sudOuest.y);
  panel.innerHTML = "";
  document.getElementById("loading").hidden = true;
  pageActuelle = null;
  afficherAdresseActuelle();
}

dessinerPoles(GEO);
