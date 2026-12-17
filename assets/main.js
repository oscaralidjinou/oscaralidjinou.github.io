// Résultats issus du rapport de stage (laboratoire isolé, 2026).
const SCENARIOS = {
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
      copy.textContent = "Adresse copiée";
    } catch {
      copy.textContent = "Copie impossible";
    }
    setTimeout(() => { copy.textContent = "Copier l’adresse"; }, 2500);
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

// Accueil : des requêtes traversent un filtre, les attaques (orange) y sont arrêtées.
const toile = document.getElementById("flux");
const ctx = toile.getContext("2d");
const COULOIRS = 5;
let L = 0, H = 0, paquets = [], impacts = [], precedent = 0, attente = 0, visible = false, image = 0;

const creer = x => ({
  x, c: Math.floor(Math.random() * COULOIRS), v: 70 + Math.random() * 60,
  t: 8 + Math.random() * 16, attaque: Math.random() < .3
});
const hauteur = c => (c + .5) * H / COULOIRS;

function dessiner() {
  const mur = L / 2;
  ctx.clearRect(0, 0, L, H);
  ctx.fillStyle = "#4a4440";
  ctx.fillRect(mur - 1, 0, 2, H);
  for (const p of paquets) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.x / 90, (L - p.x) / 90));
    ctx.fillStyle = p.attaque ? "#ff7712" : "#8d857e";
    ctx.fillRect(p.x - p.t, hauteur(p.c) - 1.5, p.t, 3);
  }
  for (const i of impacts) {
    ctx.globalAlpha = i.vie;
    ctx.fillStyle = "#ff7712";
    const h = H / COULOIRS * (.5 + .5 * i.vie);
    ctx.fillRect(mur - 2, hauteur(i.c) - h / 2, 4, h);
  }
  ctx.globalAlpha = 1;
}

function animer(t) {
  const dt = Math.min((t - precedent) / 1000, .05);
  precedent = t;
  attente -= dt;
  if (attente <= 0) {
    paquets.push(creer(0));
    attente = 170 / Math.max(L, 320) * (.6 + Math.random() * .8);
  }
  paquets.forEach(p => { p.x += p.v * dt; });
  paquets = paquets.filter(p => {
    if (p.attaque && p.x >= L / 2) {
      impacts.push({ c: p.c, vie: 1 });
      return false;
    }
    return p.x < L + p.t;
  });
  impacts.forEach(i => { i.vie -= dt * 1.6; });
  impacts = impacts.filter(i => i.vie > 0);
  dessiner();
  image = visible ? requestAnimationFrame(animer) : 0;
}

function dimensionner() {
  const r = Math.min(devicePixelRatio || 1, 2);
  L = toile.clientWidth;
  H = toile.clientHeight;
  toile.width = L * r;
  toile.height = H * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  paquets = Array.from({ length: Math.round(L / 28) }, () => creer(Math.random() * L))
    .filter(p => !(p.attaque && p.x > L / 2));
  dessiner();
}

new ResizeObserver(() => { if (toile.clientWidth !== L) dimensionner(); }).observe(toile);
if (!CALME) new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible && !image) {
    precedent = performance.now();
    image = requestAnimationFrame(animer);
  }
}).observe(toile);
