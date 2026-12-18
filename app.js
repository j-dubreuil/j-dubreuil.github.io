// Récupère les dépôts publics via l'API GitHub (sans jeton) et affiche
// ceux qui ont une page publiée, regroupés par topic.
(function () {
  const cfg = window.PORTAIL;
  const CACHE_KEY = "portail-repos-v1";
  const CACHE_MS = 10 * 60 * 1000; // 10 min, pour ménager la limite de 60 appels/h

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
        depot: d.html_url,
        maj: d.pushed_at
      }));
    ecrireCache(depots);
    return depots;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function joli(nom) { return nom.replace(/[-_]+/g, " "); }

  function carte(d) {
    return `<li class="carte">
      <a class="lien" href="${esc(d.url)}">
        <span class="nom">${esc(joli(d.nom))}</span>
        ${d.description ? `<span class="desc">${esc(d.description)}</span>` : ""}
      </a>
      <a class="source" href="${esc(d.depot)}" title="Voir le dépôt">code</a>
    </li>`;
  }

  // Page d'accueil : une tuile par catégorie
  async function accueil(el) {
    const depots = await chargerDepots();
    const topicsConnus = cfg.categories.map(c => c.topic);
    let html = `<ul class="grille">` + cfg.categories.map(c => {
      const n = depots.filter(d => d.topics.includes(c.topic)).length;
      return `<li><a class="tuile" href="${esc(c.slug)}/">
        <span class="nom">${esc(c.titre)}</span>
        <span class="desc">${esc(c.description)}</span>
        <span class="compte">${n} page${n > 1 ? "s" : ""}</span>
      </a></li>`;
    }).join("") + `</ul>`;
    const autres = depots.filter(d => !d.topics.some(t => topicsConnus.includes(t)));
    if (autres.length) {
      html += `<h2>Sans catégorie</h2><ul class="liste">${autres.map(carte).join("")}</ul>`;
    }
    el.innerHTML = html;
  }

  // Page de catégorie
  async function categorie(el, slug) {
    const c = cfg.categories.find(x => x.slug === slug);
    if (!c) { el.innerHTML = "<p>Catégorie inconnue.</p>"; return; }
    document.title = `${c.titre} · ${cfg.titre}`;
    document.getElementById("titre").textContent = c.titre;
    document.getElementById("sous-titre").textContent = c.description;
    const liste = (await chargerDepots()).filter(d => d.topics.includes(c.topic));
    el.innerHTML = liste.length
      ? `<ul class="liste">${liste.map(carte).join("")}</ul>`
      : `<p class="vide">Aucune page pour l'instant. Ajoute le topic <code>${esc(c.topic)}</code> à un dépôt qui a une GitHub Page.</p>`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const el = document.getElementById("contenu");
    const slug = document.body.dataset.categorie;
    (slug ? categorie(el, slug) : accueil(el)).catch(e => {
      el.innerHTML = `<p class="erreur">${esc(e.message)}</p>`;
    });
  });
})();
