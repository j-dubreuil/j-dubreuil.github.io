// Portail : lit la liste des dépôts publics (API GitHub, sans jeton) et
// affiche ceux qui ont une page publiée. Chaque topic trouvé sur ces dépôts
// devient une catégorie. categories.json sert seulement à donner un nom,
// une description ou un ordre à un topic, ou à en ignorer.
// Accueil : index.html — catégorie : index.html?c=<topic>
(function () {
  const CACHE_KEY = "portail-repos-v3";
  const CACHE_MS = 10 * 60 * 1000; // 10 min, pour ménager la limite de 60 appels/h
  let cfg;

  function lireCache() {
    try {
      const c = JSON.parse(sessionStorage.getItem(CACHE_KEY));
      if (c && Date.now() - c.t < CACHE_MS) return c.data;
    } catch (e) {}
    return null;
  }
  function ecrireCache(data) {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data })); } catch (e) {}
  }

  async function chargerConfig() {
    const r = await fetch("categories.json", { cache: "no-cache" });
    if (!r.ok) throw new Error("categories.json introuvable");
    cfg = await r.json();
    cfg.categories = cfg.categories || [];
    cfg.ignorer = (cfg.ignorer || []).map(t => t.toLowerCase());
  }

  // Nom par défaut d'un topic : "outils-dev-it" -> "Outils dev it"
  function nomTopic(t) {
    const s = t.replace(/[-_]+/g, " ");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // Catégories = topics présents sur les dépôts, dans l'ordre de categories.json
  // puis par ordre alphabétique
  function categoriesDe(depots) {
    const presents = new Set();
    depots.forEach(d => d.topics.forEach(t => { if (!cfg.ignorer.includes(t)) presents.add(t); }));
    const connues = cfg.categories.filter(c => presents.has(c.topic));
    const autres = [...presents]
      .filter(t => !cfg.categories.some(c => c.topic === t))
      .map(t => ({ topic: t, titre: nomTopic(t), description: "" }))
      .sort((a, b) => a.titre.localeCompare(b.titre, "fr"));
    return connues.concat(autres);
  }

  async function chargerDepots() {
    const cache = lireCache();
    if (cache) return cache;
    let tous = [];
    for (let page = 1; page <= 10; page++) {
      const r = await fetch(
        `https://api.github.com/users/${cfg.user}/repos?per_page=100&page=${page}&sort=updated`,
        { headers: { Accept: "application/vnd.github+json" } }
      );
      if (!r.ok) throw new Error(r.status === 403 ? "Limite de l'API GitHub atteinte, réessaie dans une heure." : "Erreur GitHub " + r.status);
      const lot = await r.json();
      tous = tous.concat(lot);
      if (lot.length < 100) break;
    }
    const pageSite = `${cfg.user}.github.io`.toLowerCase();
    const depots = tous
      .filter(d => !d.archived && d.name.toLowerCase() !== pageSite)
      .filter(d => d.has_pages || d.homepage)
      .map(d => ({
        nom: d.name,
        description: d.description || "",
        topics: d.topics || [],
        url: d.homepage || `https://${cfg.user}.github.io/${d.name}/`,
        depot: d.html_url
      }));
    ecrireCache(depots);
    return depots;
  }

  const dans = (d, c) => d.topics.includes(c.topic);

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  const joli = nom => nom.replace(/[-_]+/g, " ");

  function carte(d) {
    return `<li class="carte">
      <a class="lien" href="${esc(d.url)}">
        <span class="nom">${esc(joli(d.nom))}</span>
        ${d.description ? `<span class="desc">${esc(d.description)}</span>` : ""}
      </a>
      <a class="source" href="${esc(d.depot)}" aria-label="Code source de ${esc(joli(d.nom))}">code</a>
    </li>`;
  }

  function entete(titre, sousTitre, retour) {
    document.title = retour ? `${titre} · ${cfg.titre}` : cfg.titre;
    document.getElementById("retour").hidden = !retour;
    document.getElementById("titre").textContent = titre;
    document.getElementById("sous-titre").textContent = sousTitre;
  }

  async function accueil(el) {
    entete(cfg.titre, "Toutes mes pages GitHub, classées par thème.", false);
    const depots = await chargerDepots();
    const cats = categoriesDe(depots);
    let html = cats.length ? `<ul class="grille">` + cats.map(c => {
      const n = depots.filter(d => dans(d, c)).length;
      return `<li><a class="tuile" href="?c=${encodeURIComponent(c.topic)}">
        <span class="nom">${esc(c.titre)}</span>
        ${c.description ? `<span class="desc">${esc(c.description)}</span>` : ""}
        <span class="compte">${n} page${n > 1 ? "s" : ""}</span>
      </a></li>`;
    }).join("") + `</ul>` : "";
    const autres = depots.filter(d => !cats.some(c => dans(d, c)));
    if (autres.length) {
      html += `<h2>Sans catégorie</h2><ul class="liste">${autres.map(carte).join("")}</ul>`;
    }
    el.innerHTML = html;
  }

  async function categorie(el, topic) {
    const depots = await chargerDepots();
    const c = categoriesDe(depots).find(x => x.topic === topic);
    if (!c) { entete("Catégorie vide", "", true); el.innerHTML = `<p class="vide">Aucune page n'a le topic <code>${esc(topic)}</code>.</p>`; return; }
    entete(c.titre, c.description || "", true);
    const liste = depots.filter(d => dans(d, c));
    el.innerHTML = liste.length
      ? `<ul class="liste">${liste.map(carte).join("")}</ul>`
      : `<p class="vide">Aucune page pour l'instant. Ajoute le topic <code>${esc(c.topic)}</code> à un dépôt qui a une GitHub Page.</p>`;
  }

  async function afficher() {
    const el = document.getElementById("contenu");
    el.innerHTML = `<p class="chargement">Chargement…</p>`;
    const topic = new URLSearchParams(location.search).get("c");
    try {
      if (!cfg) await chargerConfig();
      await (topic ? categorie(el, topic) : accueil(el));
    } catch (e) {
      el.innerHTML = `<p class="erreur">${esc(e.message)}</p>`;
    }
  }

  document.addEventListener("DOMContentLoaded", afficher);
})();
