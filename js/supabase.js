const SUPABASE_URL = "https://wzetzlhxifbjncxaqtnz.supabase.co";
const SUPABASE_CLE = "sb_publishable_Yy-MrWqtWFU-0BPu4OYGqw_FB9fQQCk";

// « Se souvenir de moi » : décoché, la session s'arrête à la fermeture de l'onglet
const stockage = {
  getItem: (k) => sessionStorage.getItem(k) ?? localStorage.getItem(k),
  setItem: (k, v) => {
    const temporaire = localStorage.getItem("bclip_temporaire") === "oui";
    (temporaire ? localStorage : sessionStorage).removeItem(k);
    (temporaire ? sessionStorage : localStorage).setItem(k, v);
  },
  removeItem: (k) => { localStorage.removeItem(k); sessionStorage.removeItem(k); },
};

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_CLE, {
  auth: { storage: stockage },
});
