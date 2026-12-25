const el = (id) => document.getElementById(id);
let marqueId = null;

function message(type, texte) {
  el("brand-error").hidden = true;
  el("brand-success").hidden = true;
  el("brand-" + type).textContent = texte;
  el("brand-" + type).hidden = false;
}

async function charger() {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return location.replace("connexion.html");

  const { data, error } = await db.from("marques")
    .select("id, nom, ton, public_cible").limit(1).maybeSingle();
  if (error) return message("error", "Chargement impossible. Rechargez la page.");

  if (data) {
    marqueId = data.id;
    el("brand-name").value = data.nom;
    el("brand-tone").value = data.ton || "";
    el("brand-audience").value = data.public_cible || "";
  }
  el("brand-save-button").disabled = false;
}

el("brand-save-button").disabled = true;

el("brand-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const marque = {
    nom: el("brand-name").value.trim(),
    ton: el("brand-tone").value.trim(),
    public_cible: el("brand-audience").value.trim(),
  };
  if (!marque.nom) return message("error", "Écrivez le nom de votre marque.");

  el("brand-save-button").disabled = true;
  const requete = marqueId
    ? db.from("marques").update(marque).eq("id", marqueId)
    : db.from("marques").insert(marque);
  const { data, error } = await requete.select("id").single();
  el("brand-save-button").disabled = false;

  if (error) return message("error", "Enregistrement impossible : " + error.message);
  marqueId = data.id;
  message("success", "Marque enregistrée.");
});

charger();
