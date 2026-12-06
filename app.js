pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";

const STORAGE_KEY = "ridery_memoire_review_v1";

// French concept & synonym dictionary for "Chercheur d'idée"
const CONCEPT_MAP = {
  merci: ["remerciements", "gratitude", "tuteur", "equipe", "ecole", "soutien"],
  remerciement: ["remerciements", "merci", "gratitude", "lucas", "jacquier"],
  automatisation: ["automatiser", "n8n", "workflow", "webhook", "api", "shopify", "aircall", "elevenlabs"],
  assistant: ["vocal", "elevenlabs", "mistral", "ia", "intelligence", "artificielle", "conversationnel"],
  vocal: ["voix", "elevenlabs", "appel", "telephonie", "aircall", "stt", "tts", "transcription", "assistant"],
  ia: ["intelligence", "artificielle", "elevenlabs", "mistral", "llm", "nlp", "algorithme", "semantique"],
  cout: ["budget", "prix", "opex", "tarif", "mensuel", "340", "289", "383", "abonnement", "euro"],
  prix: ["cout", "budget", "tarif", "opex", "340", "smic", "2010", "elevenlabs", "n8n"],
  smic: ["secretaire", "recrutement", "salaire", "patronales", "rgdu", "2010", "1897", "employeur", "temps plein"],
  secretaire: ["smic", "recrutement", "embauche", "alternant", "formation", "salaire", "comparatif"],
  rentabilite: ["roi", "amortissement", "payback", "seuil", "marge", "scenario", "prudent", "realiste", "gain"],
  amortissement: ["payback", "rentabilite", "roi", "seuil", "point mort", "jours", "mois"],
  rgpd: ["cnil", "donnees", "confidentialite", "conservation", "ai act", "deshumaniser", "accueil"],
  loi: ["rgpd", "cnil", "legal", "reglementaire", "ai act", "conservation"],
  canada: ["pvt", "expatrier", "visa", "conclusion personnelle", "concours", "fonction publique"],
  pvt: ["canada", "conclusion personnelle", "fonction publique", "concours", "2027"],
  futur: ["conclusion personnelle", "pvt", "canada", "concours", "fonction publique"],
  concurrent: ["porter", "intensite", "concurrence", "swot", "surf shop", "decathlon", "flysurf"],
  marche: ["pestel", "porter", "kitesurf", "wingfoil", "croissance", "europeen"],
  strategie: ["swot", "croise", "bmc", "7p", "offensive", "defensive", "contournement"],
  sondage: ["enquete", "250", "repondants", "btoc", "annexe 3", "annexe 4", "figure"],
  graphique: ["figure", "annexe 4", "courbe", "camembert", "visuel", "reporting"],
  entretien: ["interview", "annexe 1", "annexe 2", "lucas", "jacquier", "kevin", "brigant"],
  interview: ["entretien", "annexe 1", "annexe 2", "lucas", "brigant"],
  logo: ["annexe 5", "ecosysteme", "aircall", "elevenlabs", "mistral", "n8n", "shopify"],
  outil: ["stack", "annexe 5", "aircall", "elevenlabs", "mistral", "n8n", "shopify"],
  source: ["annexe 6", "bibliographie", "webographie", "urssaf", "cnil", "service-public", "lien"],
  lien: ["annexe 6", "source", "url", "cliquable", "urssaf", "cnil"],
  mission: ["bilan", "competences", "apprentissage", "marseille", "shopify", "api"],
  leboncoin: ["marketplace", "prospects", "non qualifies", "12h", "14h", "routage", "numero dedie"],
  routage: ["numero dedie", "client fidele", "court-circuite", "shopify", "webhook", "n8n"],
  kpi: ["indicateur", "pilotage", "csat", "conversion", "delai", "qualification"],
};

const STOPWORDS = new Set([
  "le", "la", "les", "un", "une", "des", "du", "de", "d", "l", "et", "ou", "a", "au", "aux",
  "en", "dans", "par", "pour", "sur", "avec", "sans", "sous", "ce", "cet", "cette", "ces",
  "il", "elle", "ils", "elles", "on", "nous", "vous", "je", "tu", "se", "sa", "son", "ses",
  "qui", "que", "quoi", "dont", "ou", "est", "sont", "etre", "avoir", "fait", "faire",
  "plus", "moins", "tres", "tout", "tous", "toute", "ca", "c", "ne", "pas", "si", "comme"
]);

const state = {
  pdfDoc: null,
  indexData: null,
  scale: 1.25,
  currentPage: 1,
  annotateMode: true,
  filter: "all",
  exactMatches: [],
  exactIdx: -1,
  // Persisted data
  sectionRatings: {}, // { secId: 'good'|'mid'|'bad' }
  annotations: [],    // [{ id, page, x, y, verdict, target, comment, createdAt }]
  editingAnnoId: null,
  pendingCoords: null, // { page, x, y }
};

const pageElements = new Map(); // pageNum -> { card, canvas, textLayer, annoLayer, renderedScale }

function normalizeText(str) {
  return (str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}

function loadState() {
  // 1. Check URL hash first
  if (location.hash.startsWith("#annos=")) {
    try {
      const b64 = decodeURIComponent(location.hash.slice(7));
      const jsonStr = decodeURIComponent(escape(atob(b64)));
      const parsed = JSON.parse(jsonStr);
      if (parsed && Array.isArray(parsed.annotations)) {
        state.annotations = parsed.annotations;
        state.sectionRatings = parsed.sectionRatings || {};
        saveState(false);
        showToast("Annotations chargées depuis le lien partagé !");
        return;
      }
    } catch (e) {
      console.warn("Invalid hash data", e);
    }
  }
  // 2. Fallback to localStorage
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state.annotations = parsed.annotations || [];
      state.sectionRatings = parsed.sectionRatings || {};
    }
  } catch (e) {}
}

function saveState(updateStats = true) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      sectionRatings: state.sectionRatings,
      annotations: state.annotations,
    })
  );
  if (updateStats) {
    renderSections();
    renderAnnotationsList();
    renderAllPagePins();
  }
}

async function init() {
  loadState();

  const [idxResp, pdfDoc] = await Promise.all([
    fetch("search-index.json").then((r) => r.json()),
    pdfjsLib.getDocument("memoire.pdf").promise,
  ]);
  state.indexData = idxResp;
  state.pdfDoc = pdfDoc;
  document.getElementById("totalPageNum").textContent = pdfDoc.numPages;

  renderSections();
  renderAnnotationsList();
  await buildPagePlaceholders();
  setupObserver();
  setupEvents();
}

function getSectionForPage(pageNum) {
  if (!state.indexData) return "";
  let best = "";
  for (const s of state.indexData.sections) {
    if (s.page <= pageNum) best = s.title;
    else break;
  }
  return best;
}

function renderSections() {
  const container = document.getElementById("sectionsList");
  if (!state.indexData) return;
  container.innerHTML = "";

  let ratedCount = 0;
  state.indexData.sections.forEach((sec) => {
    const rating = state.sectionRatings[sec.id] || null;
    if (rating) ratedCount++;
    const hasNotes = state.annotations.some((a) => a.target === sec.title);

    const div = document.createElement("div");
    div.className = `sec-item l${sec.level}`;
    div.dataset.page = sec.page;

    const top = document.createElement("div");
    top.className = "sec-top";
    const titleSpan = document.createElement("span");
    titleSpan.textContent = sec.title;
    const pageSpan = document.createElement("span");
    pageSpan.className = "sec-page";
    pageSpan.textContent = `p.${sec.page}`;
    top.append(titleSpan, pageSpan);

    const ctrls = document.createElement("div");
    ctrls.className = "sec-controls";

    [
      ["good", "👍", "Bien"],
      ["mid", "🟰", "Peut mieux faire"],
      ["bad", "👎", "Pas bien"],
    ].forEach(([val, emoji, label]) => {
      const btn = document.createElement("button");
      btn.className = `rate-btn ${rating === val ? `sel-${val}` : ""}`;
      btn.textContent = emoji;
      btn.title = label;
      btn.onclick = (e) => {
        e.stopPropagation();
        if (state.sectionRatings[sec.id] === val) delete state.sectionRatings[sec.id];
        else state.sectionRatings[sec.id] = val;
        saveState();
      };
      ctrls.appendChild(btn);
    });

    const noteBtn = document.createElement("button");
    noteBtn.className = `rate-btn ${hasNotes ? "has-note" : ""}`;
    noteBtn.textContent = "💬";
    noteBtn.title = "Ajouter une remarque sur cette partie";
    noteBtn.onclick = (e) => {
      e.stopPropagation();
      goToPage(sec.page);
      openAnnoModal({ page: sec.page, x: 50, y: 18 }, sec.title);
    };
    ctrls.appendChild(noteBtn);

    div.onclick = () => goToPage(sec.page);
    div.append(top, ctrls);
    container.appendChild(div);
  });

  document.getElementById("secStats").textContent = `${ratedCount}/${state.indexData.sections.length} notées`;
}

async function buildPagePlaceholders() {
  const container = document.getElementById("pdfPagesContainer");
  container.innerHTML = "";
  pageElements.clear();

  const firstPage = await state.pdfDoc.getPage(1);
  const vp = firstPage.getViewport({ scale: state.scale });

  for (let p = 1; p <= state.pdfDoc.numPages; p++) {
    const card = document.createElement("div");
    card.className = `pdf-page-card ${state.annotateMode ? "annotate-cursor" : ""}`;
    card.dataset.page = p;
    card.style.width = `${vp.width}px`;
    card.style.height = `${vp.height}px`;

    const canvas = document.createElement("canvas");
    const textLayer = document.createElement("div");
    textLayer.className = "textLayer";
    const annoLayer = document.createElement("div");
    annoLayer.className = "anno-layer";

    card.append(canvas, textLayer, annoLayer);

    card.addEventListener("click", (e) => {
      if (!state.annotateMode) return;
      // Don't trigger if user is selecting text or clicking an existing pin
      if (e.target.closest(".anno-pin")) return;
      const sel = window.getSelection().toString().trim();
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      const defaultTarget = sel ? `« ${sel.slice(0, 80)} »` : getSectionForPage(p);
      openAnnoModal({ page: p, x, y }, defaultTarget);
    });

    container.appendChild(card);
    pageElements.set(p, { card, canvas, textLayer, annoLayer, renderedScale: 0 });
  }
  renderAllPagePins();
}

let observer = null;
function setupObserver() {
  if (observer) observer.disconnect();
  const root = document.getElementById("viewerWrap");
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const p = Number(entry.target.dataset.page);
        if (entry.isIntersecting) {
          renderPdfPage(p);
          if (entry.intersectionRatio > 0.35) {
            state.currentPage = p;
            document.getElementById("currentPageNum").textContent = p;
          }
        }
      });
    },
    { root, rootMargin: "450px 0px", threshold: [0.01, 0.4] }
  );
  pageElements.forEach(({ card }) => observer.observe(card));
}

async function renderPdfPage(pageNum) {
  const entry = pageElements.get(pageNum);
  if (!entry || entry.renderedScale === state.scale) return;
  entry.renderedScale = state.scale;

  const page = await state.pdfDoc.getPage(pageNum);
  const vp = page.getViewport({ scale: state.scale });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  entry.card.style.width = `${vp.width}px`;
  entry.card.style.height = `${vp.height}px`;

  const canvas = entry.canvas;
  canvas.width = Math.floor(vp.width * dpr);
  canvas.height = Math.floor(vp.height * dpr);
  canvas.style.width = `${vp.width}px`;
  canvas.style.height = `${vp.height}px`;

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;

  // Render selectable textLayer
  entry.textLayer.innerHTML = "";
  entry.textLayer.style.width = `${vp.width}px`;
  entry.textLayer.style.height = `${vp.height}px`;
  const textContent = await page.getTextContent();
  await pdfjsLib.renderTextLayer({
    textContentSource: textContent,
    container: entry.textLayer,
    viewport: vp,
    textDivs: [],
  }).promise;

  highlightTextOnPage(pageNum);
}

function highlightTextOnPage(pageNum) {
  const entry = pageElements.get(pageNum);
  if (!entry) return;
  const q = normalizeText(document.getElementById("exactSearch").value.trim());
  const spans = entry.textLayer.querySelectorAll("span");
  spans.forEach((sp) => {
    sp.classList.remove("hl");
    if (q && q.length >= 2 && normalizeText(sp.textContent).includes(q)) {
      sp.classList.add("hl");
    }
  });
}

function renderAllPagePins() {
  pageElements.forEach(({ annoLayer }, pageNum) => {
    annoLayer.innerHTML = "";
    const pageAnnos = state.annotations.filter((a) => a.page === pageNum);
    pageAnnos.forEach((a) => {
      const pin = document.createElement("div");
      pin.className = `anno-pin ${a.verdict}`;
      pin.style.left = `${a.x}%`;
      pin.style.top = `${a.y}%`;
      pin.textContent = a.verdict === "good" ? "👍" : a.verdict === "mid" ? "🟰" : a.verdict === "bad" ? "👎" : "💬";
      pin.title = `${a.target ? a.target + " — " : ""}${a.comment || "Cliquer pour voir"}`;
      pin.onclick = (e) => {
        e.stopPropagation();
        editAnnotation(a.id);
      };
      annoLayer.appendChild(pin);
    });
  });
}

function goToPage(pageNum) {
  const p = Math.max(1, Math.min(state.pdfDoc.numPages, pageNum));
  const entry = pageElements.get(p);
  if (entry) {
    entry.card.scrollIntoView({ behavior: "smooth", block: "start" });
    state.currentPage = p;
    document.getElementById("currentPageNum").textContent = p;
    renderPdfPage(p);
  }
}

// Modal logic
function openAnnoModal(coords, defaultTarget = "", existing = null) {
  state.pendingCoords = coords;
  state.editingAnnoId = existing ? existing.id : null;

  document.getElementById("modalTitle").textContent = existing
    ? `Modifier l'annotation (Page ${coords.page})`
    : `Ajouter une annotation (Page ${coords.page})`;

  const verdict = existing ? existing.verdict : "good";
  document.querySelectorAll(".verdict-opt").forEach((el) => {
    el.classList.toggle("active", el.dataset.v === verdict);
  });

  document.getElementById("annoTargetInput").value = existing ? existing.target : defaultTarget;
  document.getElementById("annoCommentInput").value = existing ? existing.comment : "";
  document.getElementById("deleteAnnoBtn").style.display = existing ? "inline-flex" : "none";

  document.getElementById("annoModalBackdrop").classList.add("open");
  document.getElementById("annoCommentInput").focus();
}

function editAnnotation(id) {
  const a = state.annotations.find((x) => x.id === id);
  if (!a) return;
  goToPage(a.page);
  openAnnoModal({ page: a.page, x: a.x, y: a.y }, a.target, a);
}

function closeAnnoModal() {
  document.getElementById("annoModalBackdrop").classList.remove("open");
  state.editingAnnoId = null;
  state.pendingCoords = null;
}

function renderAnnotationsList() {
  const counts = { good: 0, mid: 0, bad: 0, note: 0 };
  state.annotations.forEach((a) => counts[a.verdict]++);

  document.getElementById("annoTotalCount").textContent = state.annotations.length;
  document.getElementById("cntGood").textContent = counts.good;
  document.getElementById("cntMid").textContent = counts.mid;
  document.getElementById("cntBad").textContent = counts.bad;
  document.getElementById("cntNote").textContent = counts.note;

  const list = document.getElementById("annotationsList");
  list.innerHTML = "";

  const filtered = state.annotations
    .filter((a) => state.filter === "all" || a.verdict === state.filter)
    .sort((a, b) => a.page - b.page || a.y - b.y);

  if (filtered.length === 0) {
    list.innerHTML = `<p style="font-size:12.5px;color:var(--muted);text-align:center;margin-top:24px;">
      Aucune annotation pour le moment.<br/>Cliquez n’importe où sur une page ou sur 💬 dans le sommaire !
    </p>`;
    return;
  }

  const labels = { good: "👍 Bien", mid: "🟰 Peut mieux faire", bad: "👎 Pas bien", note: "💬 Remarque" };
  filtered.forEach((a) => {
    const card = document.createElement("div");
    card.className = "anno-card";
    card.innerHTML = `
      <div class="anno-card-head">
        <span class="anno-badge ${a.verdict}">${labels[a.verdict]}</span>
        <span style="color:var(--muted)">Page ${a.page}</span>
      </div>
      ${a.target ? `<div class="anno-target">${escapeHtml(a.target)}</div>` : ""}
      <div class="anno-text">${escapeHtml(a.comment || "(Sans texte)")}</div>
    `;
    card.onclick = () => editAnnotation(a.id);
    list.appendChild(card);
  });
}

function escapeHtml(s) {
  return (s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Search 1: Exact Ctrl+F search
function runExactSearch() {
  const raw = document.getElementById("exactSearch").value.trim();
  const q = normalizeText(raw);
  const resList = document.getElementById("searchResultsList");

  pageElements.forEach((_, p) => highlightTextOnPage(p));

  if (q.length < 2) {
    state.exactMatches = [];
    state.exactIdx = -1;
    document.getElementById("exactCount").textContent = "";
    document.getElementById("searchTotalCount").textContent = "0";
    resList.innerHTML = "";
    return;
  }

  const matches = [];
  state.indexData.pages.forEach((pg) => {
    const norm = normalizeText(pg.text);
    let idx = norm.indexOf(q);
    while (idx !== -1) {
      const start = Math.max(0, idx - 50);
      const end = Math.min(pg.text.length, idx + q.length + 70);
      const snippet = pg.text.slice(start, end);
      matches.push({ page: pg.page, section: getSectionForPage(pg.page), snippet, query: raw });
      idx = norm.indexOf(q, idx + q.length);
    }
  });

  state.exactMatches = matches;
  state.exactIdx = matches.length > 0 ? 0 : -1;
  document.getElementById("exactCount").textContent = matches.length ? `1/${matches.length}` : "0";
  document.getElementById("searchTotalCount").textContent = matches.length;

  renderSearchResults(matches, raw);
  switchRightTab("search");
  if (matches.length > 0) goToPage(matches[0].page);
}

// Search 2: Semantic / Idea Search ("Chercheur d'idée")
function runIdeaSearch() {
  const raw = document.getElementById("ideaSearch").value.trim();
  const norm = normalizeText(raw);
  if (norm.length < 2) {
    document.getElementById("searchTotalCount").textContent = "0";
    document.getElementById("searchResultsList").innerHTML = "";
    return;
  }

  const tokens = norm.split(/[^a-z0-9]+/).filter((t) => t.length >= 2 && !STOPWORDS.has(t));
  const expanded = new Set(tokens);
  tokens.forEach((tok) => {
    Object.entries(CONCEPT_MAP).forEach(([k, syns]) => {
      if (tok.includes(k) || k.includes(tok)) {
        expanded.add(k);
        syns.forEach((s) => expanded.add(normalizeText(s)));
      }
    });
  });

  const scored = [];
  state.indexData.pages.forEach((pg) => {
    if (pg.page <= 5) return; // prioritize real content over TOC
    const pNorm = normalizeText(pg.text);
    const secTitle = getSectionForPage(pg.page);
    const secNorm = normalizeText(secTitle);

    let score = 0;
    let bestTerm = "";
    let bestCount = 0;

    expanded.forEach((term) => {
      const isOriginal = tokens.includes(term);
      const weight = isOriginal ? 4 : 2;
      if (secNorm.includes(term)) score += weight * 3;
      const parts = pNorm.split(term);
      const cnt = parts.length - 1;
      if (cnt > 0) {
        score += Math.min(cnt, 5) * weight;
        if (cnt > bestCount || isOriginal) {
          bestCount = cnt;
          bestTerm = term;
        }
      }
    });

    if (score > 0) {
      let snippet = pg.text.slice(0, 140);
      if (bestTerm) {
        const pos = pNorm.indexOf(bestTerm);
        if (pos !== -1) {
          snippet = pg.text.slice(Math.max(0, pos - 45), Math.min(pg.text.length, pos + 95));
        }
      }
      scored.push({ page: pg.page, section: secTitle, snippet, score, query: bestTerm });
    }
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 18);
  document.getElementById("searchTotalCount").textContent = top.length;
  renderSearchResults(top, null, true);
  switchRightTab("search");
  if (top.length > 0) goToPage(top[0].page);
}

function renderSearchResults(results, exactQuery = null, isIdea = false) {
  const list = document.getElementById("searchResultsList");
  list.innerHTML = "";
  if (results.length === 0) {
    list.innerHTML = `<p style="font-size:12.5px;color:var(--muted);text-align:center;margin-top:24px;">Aucun résultat trouvé.</p>`;
    return;
  }

  results.forEach((r) => {
    const card = document.createElement("div");
    card.className = "search-result-card";
    let snipHtml = escapeHtml(r.snippet);
    const hlTerm = exactQuery || r.query;
    if (hlTerm) {
      const re = new RegExp(`(${hlTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
      snipHtml = snipHtml.replace(re, "<mark>$1</mark>");
    }
    card.innerHTML = `
      <div class="sr-head">
        <span>Page ${r.page}${isIdea ? " · 💡 Pertinence" : ""}</span>
        <span style="color:var(--muted);font-weight:500;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(r.section)}</span>
      </div>
      <div class="sr-snippet">…${snipHtml}…</div>
    `;
    card.onclick = () => goToPage(r.page);
    list.appendChild(card);
  });
}

function switchRightTab(tab) {
  const isAnnos = tab === "annos";
  document.getElementById("tabAnnos").classList.toggle("active", isAnnos);
  document.getElementById("tabSearch").classList.toggle("active", !isAnnos);
  document.getElementById("annosPane").style.display = isAnnos ? "flex" : "none";
  document.getElementById("searchPane").style.display = isAnnos ? "none" : "flex";
}

function setupEvents() {
  // Search inputs
  let exactTimer = null;
  document.getElementById("exactSearch").addEventListener("input", () => {
    clearTimeout(exactTimer);
    exactTimer = setTimeout(runExactSearch, 180);
  });
  document.getElementById("prevMatch").onclick = () => {
    if (!state.exactMatches.length) return;
    state.exactIdx = (state.exactIdx - 1 + state.exactMatches.length) % state.exactMatches.length;
    document.getElementById("exactCount").textContent = `${state.exactIdx + 1}/${state.exactMatches.length}`;
    goToPage(state.exactMatches[state.exactIdx].page);
  };
  document.getElementById("nextMatch").onclick = () => {
    if (!state.exactMatches.length) return;
    state.exactIdx = (state.exactIdx + 1) % state.exactMatches.length;
    document.getElementById("exactCount").textContent = `${state.exactIdx + 1}/${state.exactMatches.length}`;
    goToPage(state.exactMatches[state.exactIdx].page);
  };

  let ideaTimer = null;
  document.getElementById("ideaSearch").addEventListener("input", () => {
    clearTimeout(ideaTimer);
    ideaTimer = setTimeout(runIdeaSearch, 200);
  });

  // Ctrl+F shortcut
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
      e.preventDefault();
      document.getElementById("exactSearch").focus();
    }
  });

  // Page & Zoom
  document.getElementById("prevPageBtn").onclick = () => goToPage(state.currentPage - 1);
  document.getElementById("nextPageBtn").onclick = () => goToPage(state.currentPage + 1);
  document.getElementById("zoomInBtn").onclick = async () => {
    state.scale = Math.min(2.2, +(state.scale + 0.15).toFixed(2));
    document.getElementById("zoomLabel").textContent = `${Math.round(state.scale * 100)}%`;
    await buildPagePlaceholders();
    setupObserver();
    goToPage(state.currentPage);
  };
  document.getElementById("zoomOutBtn").onclick = async () => {
    state.scale = Math.max(0.75, +(state.scale - 0.15).toFixed(2));
    document.getElementById("zoomLabel").textContent = `${Math.round(state.scale * 100)}%`;
    await buildPagePlaceholders();
    setupObserver();
    goToPage(state.currentPage);
  };

  // Annotate mode toggle
  document.getElementById("toggleAnnotate").onclick = () => {
    state.annotateMode = !state.annotateMode;
    const btn = document.getElementById("toggleAnnotate");
    btn.classList.toggle("active", state.annotateMode);
    btn.textContent = state.annotateMode ? "✏️ Annoter : ON" : "✏️ Annoter : OFF";
    pageElements.forEach(({ card }) => card.classList.toggle("annotate-cursor", state.annotateMode));
  };

  // Modal controls
  document.querySelectorAll(".verdict-opt").forEach((el) => {
    el.onclick = () => {
      document.querySelectorAll(".verdict-opt").forEach((x) => x.classList.remove("active"));
      el.classList.add("active");
    };
  });
  document.getElementById("cancelAnnoBtn").onclick = closeAnnoModal;
  document.getElementById("saveAnnoBtn").onclick = () => {
    const verdict = document.querySelector(".verdict-opt.active")?.dataset.v || "note";
    const target = document.getElementById("annoTargetInput").value.trim();
    const comment = document.getElementById("annoCommentInput").value.trim();
    if (state.editingAnnoId) {
      const a = state.annotations.find((x) => x.id === state.editingAnnoId);
      if (a) {
        a.verdict = verdict;
        a.target = target;
        a.comment = comment;
      }
    } else if (state.pendingCoords) {
      state.annotations.push({
        id: "a_" + Date.now(),
        page: state.pendingCoords.page,
        x: +state.pendingCoords.x.toFixed(2),
        y: +state.pendingCoords.y.toFixed(2),
        verdict,
        target,
        comment,
        createdAt: new Date().toISOString(),
      });
    }
    saveState();
    closeAnnoModal();
    switchRightTab("annos");
    showToast("Annotation enregistrée !");
  };
  document.getElementById("deleteAnnoBtn").onclick = () => {
    if (!state.editingAnnoId) return;
    state.annotations = state.annotations.filter((x) => x.id !== state.editingAnnoId);
    saveState();
    closeAnnoModal();
    showToast("Annotation supprimée");
  };

  // Right sidebar tabs & filters
  document.getElementById("tabAnnos").onclick = () => switchRightTab("annos");
  document.getElementById("tabSearch").onclick = () => switchRightTab("search");
  document.querySelectorAll(".summary-bar .pill").forEach((p) => {
    p.onclick = () => {
      document.querySelectorAll(".summary-bar .pill").forEach((x) => x.classList.remove("active"));
      p.classList.add("active");
      state.filter = p.dataset.filter;
      renderAnnotationsList();
    };
  });

  // Share link
  document.getElementById("shareLinkBtn").onclick = async () => {
    const payload = JSON.stringify({
      sectionRatings: state.sectionRatings,
      annotations: state.annotations,
    });
    const b64 = btoa(unescape(encodeURIComponent(payload)));
    const url = `${location.origin}${location.pathname}#annos=${encodeURIComponent(b64)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Lien annoté copié dans le presse-papiers !");
    } catch {
      prompt("Copiez ce lien contenant toutes vos annotations :", url);
    }
  };

  // Export JSON
  document.getElementById("exportJsonBtn").onclick = () => {
    const blob = new Blob(
      [JSON.stringify({ sectionRatings: state.sectionRatings, annotations: state.annotations }, null, 2)],
      { type: "application/json" }
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "correction_memoire_the_ridery.json";
    a.click();
    showToast("Fichier de correction téléchargé !");
  };

  // Import JSON
  document.getElementById("importJsonBtn").onclick = () => document.getElementById("importFileInput").click();
  document.getElementById("importFileInput").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        state.annotations = parsed.annotations || [];
        state.sectionRatings = parsed.sectionRatings || {};
        saveState();
        showToast("Annotations importées avec succès !");
      } catch {
        alert("Fichier JSON invalide.");
      }
    };
    reader.readAsText(file);
  };
}

init();
