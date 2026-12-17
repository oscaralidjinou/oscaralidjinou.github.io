// Chargé avant l'affichage pour éviter un flash de couleur. Sombre par défaut.
let choix = null;
try { choix = localStorage.getItem("theme"); } catch { /* stockage indisponible */ }
document.documentElement.dataset.theme = choix === "light" ? "light" : "dark";
document.documentElement.classList.add("js");
