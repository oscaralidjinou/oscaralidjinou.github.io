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
