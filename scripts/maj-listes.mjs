// Lit les listes d'étoiles (star lists) de l'utilisateur via l'API GraphQL
// de GitHub, écrit listes.json et génère un dossier <slug>/index.html par liste.
// Lancé par .github/workflows/maj-listes.yml (Node 20+, aucune dépendance).
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";

const USER = process.env.GH_USER || "j-dubreuil";
const TOKEN = process.env.GH_TOKEN;
if (!TOKEN) throw new Error("GH_TOKEN manquant");

async function gql(query, variables) {
  const r = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables })
  });
  const j = await r.json();
  if (!r.ok || j.errors) throw new Error("GraphQL : " + JSON.stringify(j.errors || j));
  return j.data;
}

const Q_LISTES = `query($login:String!, $after:String) {
  user(login:$login) {
    lists(first:50, after:$after) {
      pageInfo { hasNextPage endCursor }
      nodes { id name slug description }
    }
  }
}`;

const Q_ITEMS = `query($id:ID!, $after:String) {
  node(id:$id) {
    ... on UserList {
      items(first:100, after:$after) {
        pageInfo { hasNextPage endCursor }
        nodes { ... on Repository { name owner { login } } }
      }
    }
  }
}`;

async function toutesLesListes() {
  const listes = [];
  let after = null;
  do {
    const d = await gql(Q_LISTES, { login: USER, after });
    if (!d.user) throw new Error(`Utilisateur ${USER} introuvable`);
    listes.push(...d.user.lists.nodes);
    after = d.user.lists.pageInfo.hasNextPage ? d.user.lists.pageInfo.endCursor : null;
  } while (after);

  for (const l of listes) {
    l.depots = [];
    let a = null;
    do {
      const d = await gql(Q_ITEMS, { id: l.id, after: a });
      const items = d.node.items;
      for (const n of items.nodes) if (n && n.name) l.depots.push(`${n.owner.login}/${n.name}`.toLowerCase());
      a = items.pageInfo.hasNextPage ? items.pageInfo.endCursor : null;
    } while (a);
  }
  return listes.map(({ name, slug, description, depots }) => ({
    titre: name, slug, description: description || "", depots
  }));
}

const VERSION = "202612182219"; // à changer quand app.js ou style.css changent
const RESERVES = new Set(["scripts", ".github", "app.js", "style.css", "index.html", "listes.json"]);

const gabarit = (slug) => `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Mes applications</title>
  <link rel="stylesheet" href="../style.css?v=${VERSION}">
  <script src="../app.js?v=${VERSION}"></script>
</head>
<body data-categorie="${slug}">
  <main>
    <header>
      <a class="retour" href="../">← Toutes les catégories</a>
      <h1 id="titre"></h1>
      <p id="sous-titre"></p>
    </header>
    <div id="contenu"><p class="chargement">Chargement…</p></div>
  </main>
</body>
</html>
`;

const listes = (await toutesLesListes()).filter(l => l.slug && !RESERVES.has(l.slug));

// Supprime les dossiers des listes qui n'existent plus
const ancien = existsSync("listes.json") ? JSON.parse(readFileSync("listes.json", "utf8")) : { categories: [] };
const nouveaux = new Set(listes.map(l => l.slug));
for (const c of ancien.categories || []) {
  if (!nouveaux.has(c.slug) && !RESERVES.has(c.slug) && existsSync(`${c.slug}/index.html`)) {
    rmSync(c.slug, { recursive: true, force: true });
  }
}

for (const l of listes) {
  mkdirSync(l.slug, { recursive: true });
  writeFileSync(`${l.slug}/index.html`, gabarit(l.slug));
}

writeFileSync("listes.json", JSON.stringify({ user: USER, categories: listes }, null, 2) + "\n");
console.log(`${listes.length} liste(s) : ${listes.map(l => `${l.titre} (${l.depots.length})`).join(", ")}`);
