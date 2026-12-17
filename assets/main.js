// Résultats issus du rapport de stage (laboratoire isolé, 2026).
const EN = document.documentElement.lang === "en";

const SCENARIOS = EN ? {
  sqli: [
    ["Attack", "Crafted request", "An SQL payload is sent to OWASP Juice Shop from Kali Linux."],
    ["Detection", "Rule 942100", "ModSecurity recognises the injection with libinjection."],
    ["Decision", "Rule 949110", "The anomaly score exceeds the blocking threshold."],
    ["Result", "HTTP 403", "The request is blocked before it reaches the application."]
  ],
  xss: [
    ["Attack", "Injected script", "An HTML payload is placed in the Juice Shop search parameter."],
    ["Detection", "Rule 941160", "ModSecurity spots an HTML injection and tags it “attack-xss”."],
    ["Decision", "Anomaly score", "The request’s total score exceeds the allowed threshold."],
    ["Result", "Request blocked", "The event stays in the audit log, ready for analysis."]
  ],
  ssh: [
    ["Attack", "Passwords tried", "Failed SSH logins target an Ubuntu machine from Kali Linux."],
    ["Detection", "Level 5", "Wazuh reports each failure: “sshd: authentication failed”."],
    ["Decision", "Level 10", "Repeated failures trigger a more severe alert."],
    ["Result", "MITRE T1110", "Wazuh identifies a brute force attack and the alert appears in the application."]
  ]
} : {
  sqli: [
    ["Attaque", "Requête piégée", "Depuis Kali Linux, une charge SQL est envoyée à OWASP Juice Shop."],
    ["Détection", "Règle 942100", "ModSecurity reconnaît l’injection grâce à libinjection."],
    ["Décision", "Règle 949110", "Le score d’anomalie dépasse le seuil de blocage."],
    ["Résultat", "HTTP 403", "La requête est bloquée avant d’atteindre l’application."]
  ],
  xss: [
    ["Attaque", "Script injecté", "Une charge HTML est glissée dans le paramètre de recherche de Juice Shop."],
    ["Détection", "Règle 941160", "ModSecurity repère une injection HTML et l’étiquette « attack-xss »."],
    ["Décision", "Score d’anomalie", "Le score cumulé de la requête dépasse le seuil autorisé."],
    ["Résultat", "Requête bloquée", "L’événement reste dans le journal d’audit, prêt pour l’analyse."]
  ],
  ssh: [
    ["Attaque", "Mots de passe testés", "Des connexions SSH erronées visent un poste Ubuntu depuis Kali Linux."],
    ["Détection", "Niveau 5", "Wazuh signale chaque échec : « sshd: authentication failed »."],
    ["Décision", "Niveau 10", "Les échecs répétés déclenchent une alerte plus sévère."],
    ["Résultat", "MITRE T1110", "Wazuh qualifie l’attaque de force brute et l’alerte remonte dans l’application."]
  ]
};

const steps = document.getElementById("steps");
const tabs = document.querySelectorAll(".tabs button");

tabs.forEach(tab => tab.addEventListener("click", () => {
  tabs.forEach(t => t.setAttribute("aria-pressed", String(t === tab)));
  steps.replaceChildren(...SCENARIOS[tab.dataset.k].map(([label, title, text]) => {
    const li = document.createElement("li");
    [["b", label], ["strong", title], ["span", text]].forEach(([tag, value]) => {
      const el = document.createElement(tag);
      el.textContent = value;
      li.append(el);
    });
    return li;
  }));
  steps.classList.add("go");
}));

const copy = document.getElementById("copy");
if (navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("oa.alidjinou@gmail.com");
      copy.textContent = EN ? "Address copied" : "Adresse copiée";
    } catch {
      copy.textContent = EN ? "Copy failed" : "Copie impossible";
    }
    setTimeout(() => { copy.textContent = EN ? "Copy address" : "Copier l’adresse"; }, 2500);
  });
}

const CALME = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Rubrique en cours dans le menu
const liens = new Map([...document.querySelectorAll("nav a")].map(a => [a.hash.slice(1), a]));
const reperes = new IntersectionObserver(entrees => entrees.forEach(e => {
  const lien = liens.get(e.target.id);
  if (!lien) return;
  if (e.isIntersecting) lien.setAttribute("aria-current", "true");
  else lien.removeAttribute("aria-current");
}), { rootMargin: "-45% 0px -54% 0px" });
document.querySelectorAll("main > section[id]").forEach(s => reperes.observe(s));

if (!CALME) {
  // Apparition au défilement : seuls les éléments encore hors de l'écran sont masqués.
  const vue = new IntersectionObserver(entrees => {
    entrees.filter(e => e.isIntersecting).forEach((e, i) => {
      const el = e.target;
      vue.unobserve(el);
      el.style.animationDelay = `${Math.min(i, 5) * 80}ms`;
      el.classList.add("on");
      el.addEventListener("animationend", () => {
        el.classList.remove("rv", "on");
        el.style.animationDelay = "";
      }, { once: true });
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".head, .shot, .chain-top, #steps li, .two > div, .group, .rows a, .path article, .certs li, .skills > div, .aside, .contact h2, .mail, .contact .cta").forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add("rv");
    vue.observe(el);
  });

  // Compteurs des chiffres clés
  const compteurs = new IntersectionObserver(entrees => entrees.forEach(e => {
    if (!e.isIntersecting) return;
    compteurs.unobserve(e.target);
    const final = e.target.textContent, n = parseInt(final, 10), debut = performance.now();
    const pas = t => {
      const p = Math.min(Math.max(t - debut, 0) / 1000, 1);
      e.target.textContent = p < 1 ? Math.round(n * (1 - (1 - p) ** 3)) : final;
      if (p < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }), { threshold: .6 });
  document.querySelectorAll(".facts dd").forEach(dd => compteurs.observe(dd));
}

// Mode sombre ou clair
const bouton = document.getElementById("theme");
function appliquer(theme) {
  document.documentElement.dataset.theme = theme;
  const sombre = theme === "dark";
  bouton.setAttribute("aria-label", EN
    ? `Switch to ${sombre ? "light" : "dark"} mode`
    : `Passer en mode ${sombre ? "clair" : "sombre"}`);
  document.querySelector("meta[name=theme-color]").content = sombre ? "#141110" : "#ffffff";
}
appliquer(document.documentElement.dataset.theme || "dark");
bouton.hidden = false;
bouton.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  appliquer(theme);
  try { localStorage.setItem("theme", theme); } catch { /* stockage indisponible */ }
});

// Changer de langue sans perdre la rubrique en cours de lecture
document.querySelector(".langue").addEventListener("click", e => {
  const lien = document.querySelector("nav a[aria-current]");
  if (lien) e.currentTarget.hash = lien.hash;
});

// Titre qui s'écrit. Le texte masqué garde sa place : rien ne bouge autour.
if (!CALME) {
  const lignes = [...document.querySelectorAll(".tape")].map(el => ({ el, texte: el.textContent }));
  const titre = document.querySelector(".hero h1");
  titre.setAttribute("aria-label", lignes.map(l => l.texte).join(" "));
  const curseur = document.createElement("i");
  curseur.className = "curseur";
  lignes.forEach(l => {
    l.vu = document.createElement("span");
    l.reste = document.createElement("span");
    l.reste.className = "cache";
    l.reste.textContent = l.texte;
    l.el.replaceChildren(l.vu, l.reste);
    l.el.setAttribute("aria-hidden", "true");
    l.el.classList.add("pret");
  });
  const RYTHME = 48, PAUSE = 450;
  const debut = performance.now() + 250;
  const ecrire = t => {
    let temps = t - debut, fini = true;
    for (const l of lignes) {
      const n = Math.max(0, Math.min(l.texte.length, Math.floor(temps / RYTHME)));
      if (l.vu.textContent.length !== n) {
        l.vu.textContent = l.texte.slice(0, n);
        l.reste.textContent = l.texte.slice(n);
      }
      if (n > 0 || l === lignes[0]) {
        if (l.vu.nextSibling !== curseur) l.vu.after(curseur);
      }
      if (n < l.texte.length) { fini = false; break; }
      temps -= l.texte.length * RYTHME + PAUSE;
    }
    if (!fini) return requestAnimationFrame(ecrire);
    setTimeout(() => {
      lignes.forEach(l => { l.el.textContent = l.texte; l.el.removeAttribute("aria-hidden"); });
      titre.removeAttribute("aria-label");
    }, 2700);
  };
  requestAnimationFrame(ecrire);
}

// Menu sur petit écran
const menu = document.getElementById("menu");
const nav = document.getElementById("nav");
function basculer(ouvert) {
  nav.classList.toggle("ouvert", ouvert);
  menu.setAttribute("aria-expanded", String(ouvert));
}
menu.addEventListener("click", () => basculer(menu.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", e => { if (e.target.closest("a")) basculer(false); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("ouvert")) { basculer(false); menu.focus(); }
});
document.addEventListener("click", e => { if (!e.target.closest(".top")) basculer(false); });
