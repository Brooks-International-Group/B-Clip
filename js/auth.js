const el = (id) => document.getElementById(id);

function message(prefixe, type, texte) {
  el(prefixe + "-error").hidden = true;
  el(prefixe + "-success").hidden = true;
  const zone = el(prefixe + "-" + type);
  zone.textContent = texte;
  zone.hidden = false;
}

function traduire(erreur) {
  const m = erreur.message.toLowerCase();
  if (m.includes("invalid login")) return "E-mail ou mot de passe incorrect.";
  if (m.includes("not confirmed")) return "Confirmez d'abord votre adresse e-mail.";
  if (m.includes("already registered")) return "Un compte existe déjà avec cet e-mail.";
  if (m.includes("rate limit")) return "Trop d'essais. Réessayez plus tard.";
  return "Erreur : " + erreur.message;
}

const inscription = el("registration-form");
if (inscription) {
  inscription.addEventListener("submit", async (e) => {
    e.preventDefault();
    const motDePasse = el("signup-password").value;
    if (motDePasse !== el("signup-password-confirm").value) {
      return message("signup", "error", "Les deux mots de passe sont différents.");
    }
    const bouton = el("signup-submit-button");
    bouton.disabled = true;
    const { data, error } = await db.auth.signUp({
      email: el("signup-email").value.trim(),
      password: motDePasse,
      options: {
        data: { nom: el("signup-name").value.trim() },
        emailRedirectTo: new URL("connexion.html", location.href).href,
      },
    });
    bouton.disabled = false;
    if (error) return message("signup", "error", traduire(error));
    if (data.session) return location.assign("dashboard.html");
    message("signup", "success", "Vérifiez votre boîte e-mail pour confirmer le compte.");
  });
}

const connexion = el("login-form");
if (connexion) {
  connexion.addEventListener("submit", async (e) => {
    e.preventDefault();
    localStorage.setItem("bclip_temporaire", el("login-remember").checked ? "non" : "oui");
    const bouton = el("login-submit-button");
    bouton.disabled = true;
    const { error } = await db.auth.signInWithPassword({
      email: el("login-email").value.trim(),
      password: el("login-password").value,
    });
    bouton.disabled = false;
    if (error) return message("login", "error", traduire(error));
    location.assign("dashboard.html");
  });
}
