// Minimal vanilla-JS client for the LinkedIn Text Optimizer.
// Calls the backend API served behind the same origin (nginx reverse-proxies /api/*).
//
// Lightweight i18n: add a new language by extending `translations` below with
// another key (e.g. "es") and registering an <option> in index.html.

// ---------------------------------------------------------------------------
// i18n
// ---------------------------------------------------------------------------

const translations = {
  de: {
    langName: "Deutsch",
    subtitle: "Macht aus einfachem Text eine professionellere, buzzword-bewusste LinkedIn-Fassung — lokal via Ollama.",
    labelInput: "Rohtext",
    placeholderInput: "Z. B.: Hab neue Pipeline mit Jenkins gebaut, Deployments schneller gemacht.",
    toneInfo: "Info-Bereich",
    toneHighlight: "Highlights",
    btnImprove: "Optimieren",
    btnCopy: "Kopieren",
    btnClear: "Leeren",
    labelOutput: "Optimierter Text",
    footer: "Läuft lokal · Backend spricht Ollama über HTTP · keine Daten verlassen deinen Rechner",
    errEmptyInput: "Bitte erst Text eingeben",
    busyGenerating: "Generiere … (kann einen Moment dauern)",
    emptyModelAnswer: "(leere Antwort vom Modell)",
    done: "Fertig · Modell: ",
    errorPrefix: "Fehler: ",
    copied: "In Zwischenablage kopiert",
    copyUnsupported: "Kopieren nicht unterstützt",
  },
  en: {
    langName: "English",
    subtitle: "Turns plain text into a more professional, buzzword-aware LinkedIn version — locally via Ollama.",
    labelInput: "Raw text",
    placeholderInput: "E.g.: Built new CI/CD pipeline with Jenkins, made deployments faster.",
    toneInfo: "Info section",
    toneHighlight: "Highlights",
    btnImprove: "Optimize",
    btnCopy: "Copy",
    btnClear: "Clear",
    labelOutput: "Optimized text",
    footer: "Runs locally · backend talks to Ollama over HTTP · no data leaves your machine",
    errEmptyInput: "Please enter some text first",
    busyGenerating: "Generating … (this may take a moment)",
    emptyModelAnswer: "(empty response from model)",
    done: "Done · model: ",
    errorPrefix: "Error: ",
    copied: "Copied to clipboard",
    copyUnsupported: "Copying not supported",
  },
};

const SUPPORTED_LANGS = Object.keys(translations);
const DEFAULT_LANG = "en";

function detectLang() {
  const stored = localStorage.getItem("lang");
  if (stored && translations[stored]) return stored;
  const nav = (navigator.language || "").toLowerCase();
  for (const code of SUPPORTED_LANGS) {
    if (nav.startsWith(code)) return code;
  }
  return DEFAULT_LANG;
}

let currentLang = detectLang();

function t(key) {
  return (translations[currentLang] && translations[currentLang][key]) || translations[DEFAULT_LANG][key] || key;
}

function applyI18n() {
  document.documentElement.lang = currentLang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.title = "LinkedIn Text Optimizer";
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

const els = {
  input: document.getElementById("input"),
  tone: document.getElementById("tone"),
  improve: document.getElementById("btn-improve"),
  copy: document.getElementById("btn-copy"),
  clear: document.getElementById("btn-clear"),
  output: document.getElementById("output"),
  status: document.getElementById("status"),
  lang: document.getElementById("lang"),
};

function setStatus(text, cls = "") {
  els.status.textContent = text;
  els.status.className = "status" + (cls ? " " + cls : "");
}

async function improve() {
  const text = els.input.value.trim();
  if (!text) {
    setStatus(t("errEmptyInput"), "error");
    return;
  }

  els.improve.disabled = true;
  setStatus(t("busyGenerating"), "busy");
  els.output.textContent = "…";

  try {
    const res = await fetch("/api/improve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, tone: els.tone.value }),
    });

    if (!res.ok) {
      let detail = "";
      try { detail = (await res.json()).error; } catch (_) { detail = await res.text(); }
      throw new Error(`HTTP ${res.status}${detail ? ": " + detail : ""}`);
    }

    const data = await res.json();
    els.output.textContent = data.improved || t("emptyModelAnswer");
    setStatus(t("done") + (data.model || "?"));
  } catch (err) {
    els.output.textContent = "—";
    setStatus(t("errorPrefix") + err.message, "error");
  } finally {
    els.improve.disabled = false;
  }
}

async function copy() {
  const text = els.output.textContent;
  if (!text || text === "—") return;
  try {
    await navigator.clipboard.writeText(text);
    setStatus(t("copied"));
  } catch (_) {
    setStatus(t("copyUnsupported"), "error");
  }
}

function clear() {
  els.input.value = "";
  els.output.textContent = "—";
  setStatus("");
}

// ---------------------------------------------------------------------------
// Wire up
// ---------------------------------------------------------------------------

els.improve.addEventListener("click", improve);
els.copy.addEventListener("click", copy);
els.clear.addEventListener("click", clear);

// Submit via Ctrl/Cmd+Enter from the textarea.
els.input.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") improve();
});

els.lang.value = currentLang;
els.lang.addEventListener("change", () => {
  currentLang = els.lang.value;
  localStorage.setItem("lang", currentLang);
  applyI18n();
  setStatus("");
});

applyI18n();