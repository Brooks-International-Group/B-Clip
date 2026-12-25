const el = (id) => document.getElementById(id);
const statuts = {
  en_attente: "En attente",
  en_cours: "En cours",
  terminee: "Terminée",
  erreur: "Erreur",
};

function ajouter(parent, balise, texte, classe) {
  const e = document.createElement(balise);
  e.textContent = texte;
  if (classe) e.className = classe;
  parent.appendChild(e);
  return e;
}

async function charger() {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return location.replace("connexion.html");

  const [profil, abo, projets] = await Promise.all([
    db.from("profils").select("nom").single(),
    db.from("abonnements").select("offre, quota_mensuel").single(),
    db.from("projets")
      .select("id, type_entree, contenu, cree_le, generations(id, statut, cree_le)")
      .order("cree_le", { ascending: false }),
  ]);

  el("dash-name").textContent = profil.data?.nom || session.user.email;
  if (abo.data) {
    el("dash-quota").textContent =
      `Offre ${abo.data.offre} : ${abo.data.quota_mensuel} générations par mois`;
  }

  if (projets.error) {
    el("projects-error").textContent = "Impossible de charger vos projets. Rechargez la page.";
    el("projects-error").hidden = false;
    return;
  }

  el("projects-empty").hidden = projets.data.length > 0;

  for (const p of projets.data) {
    const carte = ajouter(el("projects-list"), "article", "", "project-card");
    ajouter(carte, "h3", p.contenu.slice(0, 80));
    ajouter(carte, "p", new Date(p.cree_le).toLocaleDateString("fr-FR"));
    const derniere = p.generations.sort((a, b) => b.cree_le.localeCompare(a.cree_le))[0];
    if (!derniere) continue;
    ajouter(carte, "p", statuts[derniere.statut]);
    if (derniere.statut === "terminee") {
      ajouter(carte, "a", "Voir le résultat", "btn btn-secondary").href =
        "resultat.html?id=" + derniere.id;
    }
  }
}

el("logout-button").addEventListener("click", async () => {
  await db.auth.signOut();
  location.replace("index.html");
});

charger();
