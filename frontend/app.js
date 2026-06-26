// Minimal vanilla-JS client for the LinkedIn Text Optimizer.
// Calls the backend API served behind the same origin (nginx reverse-proxies /api/*).

const els = {
  input: document.getElementById("input"),
  tone: document.getElementById("tone"),
  improve: document.getElementById("btn-improve"),
  copy: document.getElementById("btn-copy"),
  clear: document.getElementById("btn-clear"),
  output: document.getElementById("output"),
  status: document.getElementById("status"),
};

function setStatus(text, cls = "") {
  els.status.textContent = text;
  els.status.className = "status" + (cls ? " " + cls : "");
}

async function improve() {
  const text = els.input.value.trim();
  if (!text) {
    setStatus("Bitte erst Text eingeben", "error");
    return;
  }

  els.improve.disabled = true;
  setStatus("Generiere … (kann einen Moment dauern)", "busy");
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
    els.output.textContent = data.improved || "(leere Antwort vom Modell)";
    setStatus("Fertig · Modell: " + (data.model || "?"));
  } catch (err) {
    els.output.textContent = "—";
    setStatus("Fehler: " + err.message, "error");
  } finally {
    els.improve.disabled = false;
  }
}

async function copy() {
  const text = els.output.textContent;
  if (!text || text === "—") return;
  try {
    await navigator.clipboard.writeText(text);
    setStatus("In Zwischenablage kopiert");
  } catch (_) {
    setStatus("Kopieren nicht unterstützt", "error");
  }
}

function clear() {
  els.input.value = "";
  els.output.textContent = "—";
  setStatus("");
}

els.improve.addEventListener("click", improve);
els.copy.addEventListener("click", copy);
els.clear.addEventListener("click", clear);

// Submit via Ctrl/Cmd+Enter from the textarea.
els.input.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") improve();
});