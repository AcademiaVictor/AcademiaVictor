const STORAGE_KEY = "academia-victor-mission-4-v1";

const families = {
  A: {
    name: "ați / a-ți",
    probe: { text: "În mesajul «Voi ați terminat», ce cuvânt ne arată cine face acțiunea?", options: ["terminat", "voi", "mesajul"], correct: "voi" },
    hint1: "Caută cine face acțiunea. Apare sau poate apărea «voi»?",
    hint2: "Dacă sensul este «voi ați făcut», scriem «ați». Dacă putem spune «pentru a face ție», apare «a-ți».",
    explanation: "«Ați» ajută verbul: «voi ați verificat». În «a-ți», cratima leagă «a» de «îți»: «pentru a-ți arăta».",
    guided: { text: "Am pregătit o hartă pentru ___ arăta traseul.", options: ["ați", "a-ți"], correct: "a-ți" },
    transfer: { text: "Voi ___ verificat toate coordonatele.", options: ["a-ți", "ați"], correct: "ați" },
  },
  B: {
    name: "copii / copiii",
    probe: { text: "Despre ce este vorba în «Copiii din echipa verde»?", options: ["despre copiii anume din echipa verde", "despre orice copii"], correct: "despre copiii anume din echipa verde" },
    hint1: "Este vorba despre niște copii sau despre copiii anume?",
    hint2: "Pluralul este «copii». Când adăugăm articolul pentru cei anume, obținem «copiii».",
    explanation: "«Doi copii» înseamnă oricare doi. «Copiii din echipă» îi arată pe cei anume.",
    guided: { text: "Am chemat ___ care au găsit cheia.", options: ["copii", "copiii"], correct: "copiii" },
    transfer: { text: "În curte se jucau doi ___ .", options: ["copiii", "copii"], correct: "copii" },
  },
  C: {
    name: "fi / fii",
    probe: { text: "Care început cere forma «fii»?", options: ["Nu ___ grăbit.", "Să ___ atent."], correct: "Să ___ atent." },
    hint1: "Privește cuvântul din față: începe cu «să» sau cu «nu»?",
    hint2: "În exemplele acestei misiuni: «să fii», dar «nu fi».",
    explanation: "Spunem «să fii atent», dar la imperativul negativ spunem «nu fi grăbit».",
    guided: { text: "Nu ___ grăbit când verifici codul.", options: ["fii", "fi"], correct: "fi" },
    transfer: { text: "E important să ___ atent la ultima literă.", options: ["fi", "fii"], correct: "fii" },
  },
  D: {
    name: "demult / de mult",
    probe: { text: "Ce expresie păstrează sensul din «Îl caută de mult»?", options: ["îl caută odinioară", "îl caută de mult timp"], correct: "îl caută de mult timp" },
    hint1: "Poți înlocui forma cu «odinioară» sau cu «de mult timp»?",
    hint2: "«Odinioară» conduce la «demult»; «de mult timp» conduce la «de mult».",
    explanation: "«Demult» înseamnă «odinioară». «De mult» face parte din expresia «de mult timp».",
    guided: { text: "___, în clădire era o bibliotecă.", options: ["De mult", "Demult"], correct: "Demult" },
    transfer: { text: "Nu am mai primit un mesaj ___ .", options: ["demult", "de mult"], correct: "de mult" },
  },
};

const diagnostic = [
  { id: "D1", family: "A", text: "Dacă ___ terminat, trimiteți mesajul.", options: ["a-ți", "ați"], correct: "ați" },
  { id: "D2", family: "B", text: "___ din echipa verde au găsit primul indiciu.", options: ["Copii", "Copiii"], correct: "Copiii" },
  { id: "D3", family: "C", text: "Înainte să intri, trebuie să ___ atent la semn.", options: ["fii", "fi"], correct: "fii" },
  { id: "D4", family: "D", text: "Colegii îl caută ___, dar nu l-au găsit.", options: ["demult", "de mult"], correct: "de mult" },
];

const freshState = () => ({
  version: "mission_4_v1",
  sessionId: crypto.randomUUID ? crypto.randomUUID() : `m4-${Date.now()}`,
  stage: "intro",
  diagnosticIndex: 0,
  attempts: [],
  targetFamily: null,
  probeAttempts: 0,
  helpLevel: 0,
  ruleText: "",
  guidedCorrect: false,
  guidedHintVisible: false,
  transferCorrect: false,
  startedAt: new Date().toISOString(),
  completedAt: null,
  xp: 0,
  keyFragments: 0,
  reducedMotion: false,
});

let state = loadState();
const stage = document.getElementById("stage");
const progressBar = document.getElementById("progress-bar");
const xpNode = document.getElementById("xp");
const keyNode = document.getElementById("key");
const motionToggle = document.getElementById("motion-toggle");

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved?.version === "mission_4_v1" ? saved : freshState();
  } catch { return freshState(); }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  xpNode.textContent = `${state.xp} XP`;
  keyNode.textContent = `Cheie ${state.keyFragments}/3`;
}

function record(itemId, family, value, correct, helpLevel = 0) {
  state.attempts.push({ itemId, family, value, correct, helpLevel, at: new Date().toISOString() });
  saveState();
}

function victor(text) {
  return `<div class="victor"><div class="victor-avatar" aria-hidden="true">V</div><p class="victor-line">${text}</p></div>`;
}

function setProgress(value) { progressBar.style.width = `${Math.max(4, value)}%`; }

function panel(content, center = false) {
  stage.className = "stage";
  stage.innerHTML = `<div class="panel${center ? " center" : ""}">${content}</div>`;
}

function choiceButtons(options, action) {
  return `<div class="choices">${options.map((option, index) => `<button class="choice" type="button" data-action="${action}" data-value="${encodeURIComponent(option)}">${option}</button>`).join("")}</div>`;
}

function render() {
  document.body.classList.toggle("reduce-motion", state.reducedMotion);
  motionToggle.setAttribute("aria-pressed", String(state.reducedMotion));
  saveState();
  const views = { intro: renderIntro, diagnostic: renderDiagnostic, target: renderTarget, probe: renderProbe, hint: renderHint, rule: renderRule, guided: renderGuided, guidedFeedback: renderGuidedFeedback, transfer: renderTransfer, result: renderResult };
  (views[state.stage] || renderIntro)();
}

function renderIntro() {
  setProgress(4);
  panel(`<div class="scanner" aria-hidden="true">⌁</div><p class="eyebrow">Arhiva 7-B</p><h2>Patru mesaje au fost modificate.</h2><p class="lead">Scannerul găsește locul, dar nu și forma corectă. Tu alegi ce rămâne în mesaj.</p>${victor("Eu țin scannerul. Tu repari ce nu se leagă.")}<div class="actions"><button class="primary" data-action="start">Începem</button><button class="secondary" data-action="reset">Reîncepe misiunea</button></div>`, true);
}

function renderDiagnostic() {
  const item = diagnostic[state.diagnosticIndex];
  setProgress(10 + state.diagnosticIndex * 12);
  panel(`<p class="counter">Mesaj ${state.diagnosticIndex + 1} din 4</p><div class="message-card"><span class="message-label">Semnal instabil</span><p class="message">${item.text.replace("___", '<span class="blank">___</span>')}</p></div>${choiceButtons(item.options, "diagnostic-answer")}<p class="micro">Alege forma care face mesajul corect. Regula nu este afișată înainte de prima încercare.</p>`);
}

function chooseTarget() {
  const firstWrong = diagnostic.find(item => state.attempts.some(a => a.itemId === item.id && !a.correct));
  state.targetFamily = firstWrong?.family || "C";
  state.stage = "target";
  saveState();
}

function renderTarget() {
  setProgress(58);
  const family = families[state.targetFamily];
  panel(`<p class="eyebrow">Scanare încheiată</p><h2>Un tipar merită verificat.</h2><p class="lead">Urmărim diferența <strong>${family.name}</strong>. Un singur răspuns nu ne spune cauza, așa că mai facem o probă.</p>${victor("Nu ghicim de ce s-a întâmplat. Îl testăm.")}<div class="actions"><button class="primary" data-action="open-probe">Continuă</button></div>`);
}

function renderProbe() {
  setProgress(65);
  const family = families[state.targetFamily];
  panel(`<p class="eyebrow">Probă de diferențiere</p><h2>${family.probe.text}</h2>${choiceButtons(family.probe.options, "probe-answer")}<p class="micro">Proba verifică indiciul folosit, nu pune o etichetă.</p>`);
}

function renderHint() {
  setProgress(70);
  const family = families[state.targetFamily];
  const level = state.helpLevel;
  const text = level === 1 ? family.hint1 : family.hint2;
  panel(`<p class="eyebrow">Indiciu ${level} din 2</p><h2>${text}</h2>${victor(level === 1 ? "Uită-te doar la partea asta." : "Acum încearcă tu.")}<div class="actions"><button class="primary" data-action="retry-probe">Încerc din nou</button>${level === 1 ? '<button class="secondary" data-action="more-hint">Mai vreau un indiciu</button>' : '<button class="secondary" data-action="show-explanation">Arată-mi regula pe scurt</button>'}</div>`);
}

function renderRule() {
  setProgress(76);
  const family = families[state.targetFamily];
  const support = state.helpLevel >= 2 ? `<div class="feedback work">${family.explanation}</div>` : "";
  panel(`<p class="eyebrow">Regula ta</p><h2>Cum ai recunoaște forma data viitoare?</h2><p class="lead">Completează în cuvintele tale: „Aleg forma corectă uitându-mă la...”</p><input class="rule-input" id="rule-input" maxlength="120" autocomplete="off" value="${escapeHtml(state.ruleText)}" placeholder="Scrie un indiciu scurt">${support}<div class="actions"><button class="primary" data-action="save-rule">Testez regula</button><button class="secondary" data-action="use-rule-help">Prefer o formulare ajutată</button></div>`);
}

function renderGuided() {
  setProgress(84);
  const family = families[state.targetFamily];
  const hint = state.guidedHintVisible ? `<div class="feedback work">${family.hint1}</div>` : "";
  panel(`<p class="eyebrow">Aplicare ghidată</p><div class="message-card"><span class="message-label">Mesaj de probă</span><p class="message">${family.guided.text.replace("___", '<span class="blank">___</span>')}</p></div>${choiceButtons(family.guided.options, "guided-answer")}${hint}<div class="actions"><button class="secondary" data-action="guided-hint">Arată indiciul</button></div>`);
}

function renderGuidedFeedback() {
  setProgress(88);
  const family = families[state.targetFamily];
  panel(`<p class="eyebrow">Desfacem pasul</p><h2>Forma corectă este „${family.guided.correct}”.</h2><div class="feedback work">${family.explanation}</div>${victor("Acesta a fost exemplul ghidat. Următorul mesaj este nou și îl verifici singur.")}<div class="actions"><button class="primary" data-action="open-transfer">Continuă fără indiciu</button></div>`);
}

function renderTransfer() {
  setProgress(93);
  const family = families[state.targetFamily];
  panel(`<p class="eyebrow">Transfer independent</p><h2>Scanner oprit. Acum verifici singur.</h2><div class="message-card"><span class="message-label">Context nou</span><p class="message">${family.transfer.text.replace("___", '<span class="blank">___</span>')}</p></div>${choiceButtons(family.transfer.options, "transfer-answer")}<p class="micro">Aici nu apare un indiciu determinant. Rezultatul se salvează separat de practica ghidată.</p>`);
}

function resultCopy() {
  if (state.transferCorrect && state.helpLevel === 0) return ["Mesaj reparat", "Ai folosit regula într-un context nou, fără indiciu.", "Scannerul era oprit. Tot ai prins diferența."];
  if (state.transferCorrect) return ["Mesaj reparat", "Ai folosit regula într-un context nou. Ajutorul de mai devreme rămâne notat separat.", "Regula a ținut și în mesajul nou."];
  if (state.guidedCorrect) return ["Regula este în lucru", "Cu indiciul ai găsit forma. În mesajul nou încă nu a rămas stabilă.", "Nu o declarăm reparată. Avem un indiciu bun pentru data viitoare."];
  return ["Am găsit locul sensibil", "Misiunea a arătat unde este nevoie de încă o probă.", "Mai util decât să ghicim. Data viitoare pornim de aici."];
}

function renderResult() {
  setProgress(100);
  const [title, text, victorLine] = resultCopy();
  const family = families[state.targetFamily];
  const evidence = state.transferCorrect ? "transfer independent" : state.guidedCorrect ? "succes ghidat" : "dovezi insuficiente";
  panel(`<p class="eyebrow">Misiune încheiată</p><h2>${title}</h2><p class="lead">${text}</p>${victor(victorLine)}<div class="result-grid"><div class="result-card"><span class="micro">XP</span><strong>${state.xp}</strong></div><div class="result-card"><span class="micro">Cheie</span><strong>${state.keyFragments}/3</strong></div><div class="result-card"><span class="micro">Sticker</span><strong>Semnal curat</strong></div></div><div class="parent-note"><strong>Rezumat de progres</strong><p>A lucrat diferența „${family.name}”. Nivelul dovezii: ${evidence}. ${state.transferCorrect ? "A aplicat forma într-un context nou." : "Este necesară o revenire într-un context nou."} Retenția nu a fost încă verificată.</p></div><div class="actions"><button class="primary" data-action="continue-later">Continuăm altă dată</button><button class="secondary" data-action="reset">Reia prototipul</button></div>`);
}

function escapeHtml(value = "") {
  return value.replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
}

document.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  const value = button.dataset.value ? decodeURIComponent(button.dataset.value) : null;

  if (action === "start") { state.stage = "diagnostic"; }
  if (action === "reset") { localStorage.removeItem(STORAGE_KEY); state = freshState(); }
  if (action === "diagnostic-answer") {
    const item = diagnostic[state.diagnosticIndex];
    record(item.id, item.family, value, value === item.correct, 0);
    state.diagnosticIndex += 1;
    if (state.diagnosticIndex >= diagnostic.length) chooseTarget();
  }
  if (action === "open-probe" || action === "retry-probe") state.stage = "probe";
  if (action === "probe-answer") {
    const family = families[state.targetFamily];
    const correct = value === family.probe.correct;
    state.probeAttempts += 1;
    record(`P-${state.targetFamily}`, state.targetFamily, value, correct, state.helpLevel);
    if (correct) state.stage = "rule";
    else { state.helpLevel = Math.max(1, state.helpLevel); state.stage = "hint"; }
  }
  if (action === "more-hint") { state.helpLevel = 2; state.stage = "hint"; }
  if (action === "show-explanation") { state.helpLevel = 3; state.stage = "rule"; }
  if (action === "save-rule") {
    const input = document.getElementById("rule-input");
    state.ruleText = input.value.trim();
    if (!state.ruleText) { input.focus(); input.setAttribute("aria-invalid", "true"); return; }
    record("R1", state.targetFamily, state.ruleText, null, state.helpLevel);
    state.xp += 5;
    state.stage = "guided";
  }
  if (action === "use-rule-help") {
    state.ruleText = families[state.targetFamily].explanation;
    state.helpLevel = Math.max(state.helpLevel, 2);
    record("R1", state.targetFamily, "selected_supported_rule", null, state.helpLevel);
    state.stage = "guided";
  }
  if (action === "guided-hint") { state.helpLevel = Math.max(state.helpLevel, 1); state.guidedHintVisible = true; state.stage = "guided"; }
  if (action === "guided-answer") {
    const family = families[state.targetFamily];
    state.guidedCorrect = value === family.guided.correct;
    record(`G-${state.targetFamily}`, state.targetFamily, value, state.guidedCorrect, state.helpLevel);
    if (!state.guidedCorrect) {
      state.helpLevel = Math.max(state.helpLevel, 2);
      state.stage = "guidedFeedback";
    } else state.stage = "transfer";
  }
  if (action === "open-transfer") state.stage = "transfer";
  if (action === "transfer-answer") {
    const family = families[state.targetFamily];
    state.transferCorrect = value === family.transfer.correct;
    record(`T-${state.targetFamily}`, state.targetFamily, value, state.transferCorrect, 0);
    state.xp = 20 + (state.ruleText ? 5 : 0) + (state.transferCorrect ? 10 : 0);
    state.keyFragments = 1;
    state.completedAt = new Date().toISOString();
    state.stage = "result";
  }
  if (action === "continue-later") state.stage = "result";
  saveState();
  render();
});

motionToggle.addEventListener("click", () => { state.reducedMotion = !state.reducedMotion; saveState(); render(); });
render();
