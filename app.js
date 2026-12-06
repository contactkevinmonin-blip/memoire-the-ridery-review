pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";

const STORAGE_KEY = "ridery_memoire_review_v2";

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

const GRID_BLOCKS = [
  { id: "general", title: "🌟 Remarque générale sur l’ensemble du mémoire (fond, forme, cohérence)" },
  { id: "intro", title: "Remerciements, Introduction générale & Problématique" },
  { id: "entreprise", title: "Présentation de The Ridery, BMC & Marketing Mix (7P)" },
  { id: "diag_ext", title: "Diagnostics externes : PESTEL & 5 Forces de Porter" },
  { id: "swot", title: "Matrice BCG, SWOT & SWOT Croisé (section 2.3.3)" },
  { id: "missions", title: "Bilan de compétences & Présentation des missions (section 3)" },
  { id: "methodo", title: "Méthodologie & Enquêtes (API Shopify, équipe, sondage 250 BtoC)" },
  { id: "graphiques", title: "Graphiques & Tableaux (Figures 1 à 8 : clarté, placement, analyse)" },
  { id: "archi_ia", title: "Architecture technique retenue (Aircall + ElevenLabs + Mistral + n8n + Shopify)" },
  { id: "finance", title: "Modélisation financière (OPEX 340 €, SMIC 2 010 €, 3 scénarios ROI & amortissement)" },
  { id: "kpis_rgpd", title: "KPIs retenus, Limites & RGPD « sans déshumaniser »" },
  { id: "conclusions", title: "Conclusion générale, Conclusion personnelle & Bibliographie" },
  { id: "annexes_qual", title: "Annexes 1 & 2 (Retranscriptions Lucas Jacquier & Kévin Brigant)" },
  { id: "annexes_quant", title: "Annexes 3, 4, 5 & 6 (Sondage chiffré, graphiques, logos, sources)" },
];

const QCM_QUESTIONS = [
  {
    id: "q1",
    q: "1. La problématique est-elle clairement formulée et la recommandation y répond-elle directement ?",
    opts: [
      "Oui, l’alignement problématique → diagnostic → recommandation est très solide",
      "Oui dans l’ensemble, mais la transition entre la Partie 2 et la Partie 3 peut être renforcée",
      "Partiellement, certains points de la problématique restent à mieux couvrir",
    ],
  },
  {
    id: "q2",
    q: "2. Que pensez-vous de la crédibilité de l’architecture technique choisie (Aircall + ElevenLabs + Mistral AI + n8n + Shopify) ?",
    opts: [
      "Très pertinente, réaliste et bien adaptée à une PME comme The Ridery",
      "Intéressante, mais mérite d’être un peu vulgarisée pour un jury non technique",
      "Trop complexe à déployer en 3 mois, prévoir un calendrier plus prudent",
    ],
  },
  {
    id: "q3",
    q: "3. Les calculs financiers (OPEX ~340 €/mois, SMIC chargé ~2 010 €/mois, 3 scénarios ROI) sont-ils convaincants ?",
    opts: [
      "Oui, les hypothèses sont transparentes, justifiées et réalistes",
      "Bons calculs, mais ajouter encore plus de prudence sur le scénario « Haute Saison »",
      "Il faudrait préciser davantage certaines charges ou coûts cachés",
    ],
  },
  {
    id: "q4",
    q: "4. Les diagnostics stratégiques (BMC, PESTEL, Porter, SWOT & SWOT Croisé) sont-ils suffisamment exploités ?",
    opts: [
      "Oui, le SWOT Croisé relie très bien les diagnostics au plan d’actions",
      "Corrects, mais quelques éléments pourraient être davantage chiffrés ou sourcés",
      "Trop descriptifs, il faut synthétiser davantage",
    ],
  },
  {
    id: "q5",
    q: "5. Que pensez-vous des graphiques (Figures 1 à 8) et de leur intégration dans le texte ?",
    opts: [
      "Clairs, bien placés et bien commentés",
      "Bons visuels, mais certains commentaires gagneraient à être un peu plus synthétiques",
      "Revoir la mise en page ou la taille de certains graphiques avant l’export final",
    ],
  },
  {
    id: "q6",
    q: "6. Les retranscriptions d’entretiens (Annexes 1 & 2) et le sondage (Annexe 3) paraissent-ils authentiques et exploitables ?",
    opts: [
      "Oui, le ton est naturel et les données appuient bien la démonstration",
      "Bien construits, quelques formulations à ajuster pour plus de neutralité académique",
      "Trop longs ou trop orientés vers la solution souhaitée",
    ],
  },
  {
    id: "q7",
    q: "7. L’approche RGPD « sans déshumaniser l’accueil » vous semble-t-elle défendable devant un jury ?",
    opts: [
      "Oui, c’est malin et fidèle au positionnement « Surf Shop » tout en respectant l’information",
      "À nuancer à l’oral : prévoir une mention écrite complémentaire sur les annonces/site",
      "Risqué juridiquement : il faudrait renforcer le consentement explicite",
    ],
  },
  {
    id: "q8",
    q: "8. Sur le plan rédactionnel (orthographe, fluidité, niveau académique), quel est votre ressenti global ?",
    opts: [
      "Fluide, professionnel et de très bon niveau académique",
      "Bon niveau général, quelques phrases encore à alléger ou corriger (voir mes pins)",
      "Nécessite une relecture approfondie de la forme avant dépôt",
    ],
  },
  {
    id: "q9",
    q: "9. Quelle est la PRIORITÉ n°1 à améliorer avant le dépôt final / la soutenance ?",
    opts: [
      "Rien de majeur : juste mettre à jour la table des matières et peaufiner la soutenance orale",
      "Approfondir la conduite du changement / l’adoption par l’équipe et les clients",
      "Revoir certains passages précis annotés directement dans le document",
    ],
  },
  {
    id: "q10",
    q: "10. En l’état actuel, quelle appréciation globale donnez-vous à ce mémoire ?",
    opts: [
      "Excellent travail (16–20/20) — Prêt pour le dépôt après micro-ajustements",
      "Très bon travail (14–16/20) — Quelques améliorations ciblées à apporter",
      "Travail correct (12–14/20) — Des points importants à retravailler",
    ],
  },
];

const state = {
  pdfDoc: null,
  indexData: null,
  scale: 1.25,
  currentPage: 1,
  annotateMode: true,
  currentAuthor: "prof", // "prof" | "kevin"
  filter: "all",
  exactMatches: [],
  exactIdx: -1,
  // Persisted data
  sectionRatings: {}, // { secId: { rating: 'good'|'mid'|'bad', author: 'prof'|'kevin' } }
  annotations: [],    // [{ id, page, x, y, verdict, target, comment, author, createdAt }]
  gridEval: {},       // { blockId: { verdict: 'good'|'mid'|'bad'|'', comment: '', author: 'prof'|'kevin' } }
  qcms: [             // Versioned QCMs: QCM #1, QCM #2, QCM #3...
    { id: 1, label: "QCM #1", author: "prof", updatedAt: null, answers: {} }
  ],
  activeQcmIndex: 0,
  editingAnnoId: null,
  pendingCoords: null,
};

const pageElements = new Map();

function normalizeText(str) {
  return (str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2700);
}

function applyParsedData(parsed) {
  if (!parsed) return;
  state.annotations = parsed.annotations || [];
  state.sectionRatings = parsed.sectionRatings || {};
  state.gridEval = parsed.gridEval || {};
  if (Array.isArray(parsed.qcms) && parsed.qcms.length > 0) {
    state.qcms = parsed.qcms;
  } else if (parsed.qcmAnswers && Object.keys(parsed.qcmAnswers).length > 0) {
    state.qcms = [{ id: 1, label: "QCM #1", author: "prof", updatedAt: new Date().toISOString(), answers: parsed.qcmAnswers }];
  } else {
    state.qcms = [{ id: 1, label: "QCM #1", author: "prof", updatedAt: null, answers: {} }];
  }
  state.activeQcmIndex = state.qcms.length - 1;
}

function loadState() {
  if (location.hash.startsWith("#annos=")) {
    try {
      const b64 = decodeURIComponent(location.hash.slice(7));
      const jsonStr = decodeURIComponent(escape(atob(b64)));
      const parsed = JSON.parse(jsonStr);
      if (parsed) {
        applyParsedData(parsed);
        saveState(false);
        showToast("Correction complète chargée depuis le lien partagé !");
        return;
      }
    } catch (e) {
      console.warn("Invalid hash data", e);
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      applyParsedData(JSON.parse(raw));
    }
  } catch (e) {}
}

function saveState(updateUI = true) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      sectionRatings: state.sectionRatings,
      annotations: state.annotations,
      gridEval: state.gridEval,
      qcms: state.qcms,
    })
  );
  if (updateUI) {
    renderSections();
    renderAnnotationsList();
    renderAllPagePins();
    renderEndQcm();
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
  renderEndQcm();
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

function getRatingVal(secId) {
  const r = state.sectionRatings[secId];
  if (!r) return null;
  return typeof r === "string" ? r : r.rating;
}

function getRatingAuthor(secId) {
  const r = state.sectionRatings[secId];
  if (!r || typeof r === "string") return "prof";
  return r.author || "prof";
}

function renderSections() {
  const container = document.getElementById("sectionsList");
  if (!state.indexData) return;
  container.innerHTML = "";

  let ratedCount = 0;
  state.indexData.sections.forEach((sec) => {
    const rating = getRatingVal(sec.id);
    const rAuthor = getRatingAuthor(sec.id);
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
        if (getRatingVal(sec.id) === val) delete state.sectionRatings[sec.id];
        else state.sectionRatings[sec.id] = { rating: val, author: state.currentAuthor };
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

    if (rating) {
      const tag = document.createElement("span");
      tag.className = `author-tag ${rAuthor}`;
      tag.textContent = rAuthor === "prof" ? "Prof" : "Kévin";
      ctrls.appendChild(tag);
    }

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
      const auth = a.author || "prof";
      const pin = document.createElement("div");
      pin.className = `anno-pin ${a.verdict} author-${auth}`;
      pin.style.left = `${a.x}%`;
      pin.style.top = `${a.y}%`;
      pin.textContent = a.verdict === "good" ? "👍" : a.verdict === "mid" ? "🟰" : a.verdict === "bad" ? "👎" : "💬";
      pin.title = `[${auth === "prof" ? "Professeur" : "Kévin"}] ${a.target ? a.target + " — " : ""}${a.comment || ""}`;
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

function openAnnoModal(coords, defaultTarget = "", existing = null) {
  state.pendingCoords = coords;
  state.editingAnnoId = existing ? existing.id : null;
  const authLabel = (existing ? existing.author : state.currentAuthor) === "prof" ? "👨‍🏫 Professeur" : "🎓 Kévin";

  document.getElementById("modalTitle").textContent = existing
    ? `Modifier l'annotation — Page ${coords.page} (${authLabel})`
    : `Nouvelle annotation — Page ${coords.page} (${authLabel})`;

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
    .filter((a) => {
      if (state.filter === "all") return true;
      if (state.filter === "prof" || state.filter === "kevin") return (a.author || "prof") === state.filter;
      return a.verdict === state.filter;
    })
    .sort((a, b) => a.page - b.page || a.y - b.y);

  if (filtered.length === 0) {
    list.innerHTML = `<p style="font-size:12.5px;color:var(--muted);text-align:center;margin-top:24px;">
      Aucune annotation pour ce filtre.<br/>Cliquez sur une page, sur 💬 dans le sommaire, ou ouvrez <b>📝 Grille & Avis</b>.
    </p>`;
    return;
  }

  const labels = { good: "👍 Bien", mid: "🟰 Peut mieux faire", bad: "👎 Pas bien", note: "💬 Remarque" };
  filtered.forEach((a) => {
    const auth = a.author || "prof";
    const card = document.createElement("div");
    card.className = "anno-card";
    card.innerHTML = `
      <div class="anno-card-head">
        <div style="display:flex;align-items:center;gap:5px;">
          <span class="anno-badge ${a.verdict}">${labels[a.verdict]}</span>
          <span class="author-tag ${auth}">${auth === "prof" ? "👨‍🏫 Professeur" : "🎓 Kévin"}</span>
        </div>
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

// Structured Grid Modal
function openGridModal() {
  const body = document.getElementById("gridModalBody");
  body.innerHTML = "";
  GRID_BLOCKS.forEach((blk) => {
    const cur = state.gridEval[blk.id] || { verdict: "", comment: "", author: state.currentAuthor };
    const div = document.createElement("div");
    div.className = "grid-item";
    div.dataset.blockId = blk.id;
    div.innerHTML = `
      <div class="grid-item-head">
        <span class="grid-item-title">${escapeHtml(blk.title)}</span>
        <div style="display:flex;gap:4px;align-items:center;">
          ${cur.author && (cur.verdict || cur.comment) ? `<span class="author-tag ${cur.author}">${cur.author === "prof" ? "👨‍🏫 Prof" : "🎓 Kévin"}</span>` : ""}
          <button type="button" class="rate-btn ${cur.verdict === "good" ? "sel-good" : ""}" data-v="good">👍 Bien</button>
          <button type="button" class="rate-btn ${cur.verdict === "mid" ? "sel-mid" : ""}" data-v="mid">🟰 À améliorer</button>
          <button type="button" class="rate-btn ${cur.verdict === "bad" ? "sel-bad" : ""}" data-v="bad">👎 Pas bien</button>
        </div>
      </div>
      <textarea placeholder="Votre remarque détaillée sur ce bloc...">${escapeHtml(cur.comment || "")}</textarea>
    `;
    div.querySelectorAll(".rate-btn").forEach((btn) => {
      btn.onclick = () => {
        const v = btn.dataset.v;
        const already = btn.classList.contains(`sel-${v}`);
        div.querySelectorAll(".rate-btn").forEach((b) => b.classList.remove("sel-good", "sel-mid", "sel-bad"));
        if (!already) btn.classList.add(`sel-${v}`);
      };
    });
    body.appendChild(div);
  });
  document.getElementById("gridModalBackdrop").classList.add("open");
}

function saveGridModal() {
  document.querySelectorAll("#gridModalBody .grid-item").forEach((div) => {
    const id = div.dataset.blockId;
    const activeBtn = div.querySelector(".rate-btn.sel-good, .rate-btn.sel-mid, .rate-btn.sel-bad");
    const verdict = activeBtn ? activeBtn.dataset.v : "";
    const comment = div.querySelector("textarea").value.trim();
    if (verdict || comment) {
      state.gridEval[id] = { verdict, comment, author: state.currentAuthor };
    } else {
      delete state.gridEval[id];
    }
  });
  saveState();
  document.getElementById("gridModalBackdrop").classList.remove("open");
  showToast("Grille d’évaluation enregistrée !");
}

// Embedded Versioned QCM at the end of the mémoire (QCM #1, QCM #2, QCM #3...)
function renderEndQcm() {
  const bar = document.getElementById("qcmVersionsBar");
  const body = document.getElementById("endQcmBody");
  const meta = document.getElementById("qcmMetaInfo");
  if (!bar || !body) return;

  if (state.activeQcmIndex >= state.qcms.length) state.activeQcmIndex = state.qcms.length - 1;
  const activeQcm = state.qcms[state.activeQcmIndex];

  // Render version pills (QCM #1, QCM #2...)
  bar.innerHTML = "";
  state.qcms.forEach((qcm, idx) => {
    const answered = Object.values(qcm.answers || {}).filter((x) => x && (x.choice || x.custom)).length;
    const pill = document.createElement("button");
    pill.className = `qcm-ver-pill ${idx === state.activeQcmIndex ? "active" : ""}`;
    const who = qcm.author === "kevin" ? "🎓" : "👨‍🏫";
    pill.textContent = `${who} ${qcm.label} (${answered}/${QCM_QUESTIONS.length})`;
    pill.onclick = () => {
      readCurrentQcmInputs();
      state.activeQcmIndex = idx;
      renderEndQcm();
    };
    bar.appendChild(pill);
  });

  const answeredCount = Object.values(activeQcm.answers || {}).filter((x) => x && (x.choice || x.custom)).length;
  const dateTxt = activeQcm.updatedAt ? ` · Mis à jour le ${new Date(activeQcm.updatedAt).toLocaleString("fr-FR")}` : "";
  meta.textContent = `${activeQcm.label} (${answeredCount}/${QCM_QUESTIONS.length} réponses)${dateTxt}`;

  body.innerHTML = "";
  QCM_QUESTIONS.forEach((item) => {
    const saved = (activeQcm.answers && activeQcm.answers[item.id]) || { choice: "", custom: "" };
    const card = document.createElement("div");
    card.className = "qcm-card";
    card.dataset.qid = item.id;

    let optsHtml = item.opts
      .map(
        (opt) => `
      <label class="qcm-opt">
        <input type="radio" name="qcm_${item.id}" value="${escapeHtml(opt)}" ${saved.choice === opt ? "checked" : ""} />
        <span>${escapeHtml(opt)}</span>
      </label>`
      )
      .join("");

    optsHtml += `
      <label class="qcm-opt">
        <input type="radio" name="qcm_${item.id}" value="__CUSTOM__" ${saved.choice === "__CUSTOM__" ? "checked" : ""} />
        <span><strong>Autre / Rédiger ma propre réponse :</strong></span>
      </label>
      <input type="text" class="qcm-custom" placeholder="Rédigez librement votre réponse si aucun choix ne convient..." value="${escapeHtml(saved.custom || "")}" />
    `;

    card.innerHTML = `<div class="qcm-q">${escapeHtml(item.q)}</div>${optsHtml}`;
    const customInput = card.querySelector(".qcm-custom");
    customInput.addEventListener("focus", () => {
      card.querySelector('input[value="__CUSTOM__"]').checked = true;
    });
    customInput.addEventListener("input", () => {
      readCurrentQcmInputs();
      saveState(false);
    });
    card.querySelectorAll('input[type="radio"]').forEach((r) => {
      r.addEventListener("change", () => {
        readCurrentQcmInputs();
        saveState(false);
      });
    });
    body.appendChild(card);
  });
}

function readCurrentQcmInputs() {
  const activeQcm = state.qcms[state.activeQcmIndex];
  if (!activeQcm) return;
  document.querySelectorAll("#endQcmBody .qcm-card").forEach((card) => {
    const qid = card.dataset.qid;
    const checked = card.querySelector(`input[name="qcm_${qid}"]:checked`);
    const custom = card.querySelector(".qcm-custom").value.trim();
    if (checked || custom) {
      activeQcm.answers[qid] = {
        choice: checked ? checked.value : custom ? "__CUSTOM__" : "",
        custom,
      };
    }
  });
  activeQcm.author = state.currentAuthor;
  activeQcm.updatedAt = new Date().toISOString();
}

function scrollToEndQcm() {
  const sec = document.getElementById("endQcmSection");
  if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
}

function createNewQcmVersion() {
  readCurrentQcmInputs();
  const nextNum = state.qcms.length + 1;
  state.qcms.push({
    id: nextNum,
    label: `QCM #${nextNum}`,
    author: state.currentAuthor,
    updatedAt: new Date().toISOString(),
    answers: {},
  });
  state.activeQcmIndex = state.qcms.length - 1;
  saveState();
  showToast(`QCM #${nextNum} créé ! Les réponses précédentes restent enregistrées.`);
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
      matches.push({ page: pg.page, section: getSectionForPage(pg.page), snippet: pg.text.slice(start, end), query: raw });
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
    if (pg.page <= 5) return;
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
      const cnt = pNorm.split(term).length - 1;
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
        if (pos !== -1) snippet = pg.text.slice(Math.max(0, pos - 45), Math.min(pg.text.length, pos + 95));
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

function buildTextReport() {
  const lines = [];
  lines.push("====================================================");
  lines.push("RAPPORT DE CORRECTION — MÉMOIRE THE RIDERY");
  lines.push(`Exporté le ${new Date().toLocaleString("fr-FR")}`);
  lines.push("====================================================\n");

  lines.push("1. GRILLE D'ÉVALUATION STRUCTURÉE (BLOCS & ANNEXES)");
  lines.push("----------------------------------------------------");
  GRID_BLOCKS.forEach((blk) => {
    const g = state.gridEval[blk.id];
    if (g && (g.verdict || g.comment)) {
      const vMap = { good: "👍 BIEN", mid: "🟰 PEUT MIEUX FAIRE", bad: "👎 PAS BIEN", "": "💬 AVIS" };
      const auth = g.author === "kevin" ? "Kévin" : "Professeur";
      lines.push(`\n[${auth}] ${blk.title} -> ${vMap[g.verdict] || ""}`);
      if (g.comment) lines.push(`   Remarque : ${g.comment}`);
    }
  });

  lines.push("\n\n2. NOTATION PAR PARTIE / SOUS-PARTIE DU SOMMAIRE");
  lines.push("----------------------------------------------------");
  if (state.indexData) {
    state.indexData.sections.forEach((s) => {
      const r = getRatingVal(s.id);
      if (r) {
        const auth = getRatingAuthor(s.id) === "kevin" ? "Kévin" : "Professeur";
        const vMap = { good: "👍 Bien", mid: "🟰 Peut mieux faire", bad: "👎 Pas bien" };
        lines.push(`- [${auth}] p.${s.page} | ${s.title} : ${vMap[r]}`);
      }
    });
  }

  lines.push("\n\n3. ANNOTATIONS SUR LES PAGES");
  lines.push("----------------------------------------------------");
  state.annotations
    .slice()
    .sort((a, b) => a.page - b.page)
    .forEach((a) => {
      const auth = (a.author || "prof") === "kevin" ? "Kévin" : "Professeur";
      const vMap = { good: "👍 Bien", mid: "🟰 Peut mieux faire", bad: "👎 Pas bien", note: "💬 Remarque" };
      lines.push(`\n[Page ${a.page} | ${auth} | ${vMap[a.verdict]}] ${a.target || ""}`);
      lines.push(`   ${a.comment || "(Sans texte)"}`);
    });

  lines.push("\n\n4. HISTORIQUE COMPLET DES QCM (QCM #1, #2, #3...)");
  lines.push("----------------------------------------------------");
  state.qcms.forEach((qcm) => {
    const auth = qcm.author === "kevin" ? "Kévin" : "Professeur";
    lines.push(`\n>>> ${qcm.label} (${auth}) <<<`);
    QCM_QUESTIONS.forEach((item) => {
      const ans = qcm.answers && qcm.answers[item.id];
      lines.push(`\n${item.q}`);
      if (!ans || (!ans.choice && !ans.custom)) {
        lines.push("   Réponse : (Non renseignée)");
      } else if (ans.choice === "__CUSTOM__") {
        lines.push(`   Réponse libre : ${ans.custom}`);
      } else {
        lines.push(`   Choix : ${ans.choice}${ans.custom ? ` | Précision : ${ans.custom}` : ""}`);
      }
    });
  });

  return lines.join("\n");
}

function setupEvents() {
  // Author switch
  document.getElementById("authorProfBtn").onclick = () => {
    state.currentAuthor = "prof";
    document.getElementById("authorProfBtn").classList.add("active");
    document.getElementById("authorKevinBtn").classList.remove("active");
    showToast("Mode rédacteur : 👨‍🏫 Professeur");
  };
  document.getElementById("authorKevinBtn").onclick = () => {
    state.currentAuthor = "kevin";
    document.getElementById("authorKevinBtn").classList.add("active");
    document.getElementById("authorProfBtn").classList.remove("active");
    showToast("Mode rédacteur : 🎓 Kévin (Auteur)");
  };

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

  // Annotate toggle
  document.getElementById("toggleAnnotate").onclick = () => {
    state.annotateMode = !state.annotateMode;
    const btn = document.getElementById("toggleAnnotate");
    btn.classList.toggle("active", state.annotateMode);
    btn.textContent = state.annotateMode ? "✏️ Annoter : ON" : "✏️ Annoter : OFF";
    pageElements.forEach(({ card }) => card.classList.toggle("annotate-cursor", state.annotateMode));
  };

  // Pin modal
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
        author: state.currentAuthor,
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

  // Grid & Embedded QCM controls
  document.getElementById("openGridBtn").onclick = openGridModal;
  document.getElementById("closeGridBtn").onclick = () => document.getElementById("gridModalBackdrop").classList.remove("open");
  document.getElementById("saveGridBtn").onclick = saveGridModal;
  document.getElementById("goToQcmFromGridBtn").onclick = () => {
    saveGridModal();
    scrollToEndQcm();
  };

  document.getElementById("openQcmBtn").onclick = scrollToEndQcm;
  document.getElementById("newQcmBtn").onclick = createNewQcmVersion;
  document.getElementById("saveEndQcmBtn").onclick = () => {
    readCurrentQcmInputs();
    saveState();
    showToast(`${state.qcms[state.activeQcmIndex].label} enregistré !`);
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
    readCurrentQcmInputs();
    const payload = JSON.stringify({
      sectionRatings: state.sectionRatings,
      annotations: state.annotations,
      gridEval: state.gridEval,
      qcms: state.qcms,
    });
    const b64 = btoa(unescape(encodeURIComponent(payload)));
    const url = `${location.origin}${location.pathname}#annos=${encodeURIComponent(b64)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Lien complet (notes + grille + tous les QCM) copié !");
    } catch {
      prompt("Copiez ce lien contenant toute votre correction :", url);
    }
  };

  // Export JSON
  document.getElementById("exportJsonBtn").onclick = () => {
    readCurrentQcmInputs();
    const blob = new Blob(
      [JSON.stringify({
        sectionRatings: state.sectionRatings,
        annotations: state.annotations,
        gridEval: state.gridEval,
        qcms: state.qcms,
      }, null, 2)],
      { type: "application/json" }
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "correction_memoire_the_ridery.json";
    a.click();
    showToast("Fichier JSON téléchargé !");
  };

  // Export TXT Report
  document.getElementById("exportTxtBtn").onclick = () => {
    readCurrentQcmInputs();
    const blob = new Blob([buildTextReport()], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rapport_correction_memoire_the_ridery.txt";
    a.click();
    showToast("Rapport lisible téléchargé !");
  };

  // Import JSON
  document.getElementById("importJsonBtn").onclick = () => document.getElementById("importFileInput").click();
  document.getElementById("importFileInput").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        applyParsedData(JSON.parse(reader.result));
        saveState();
        showToast("Correction complète importée avec succès !");
      } catch {
        alert("Fichier JSON invalide.");
      }
    };
    reader.readAsText(file);
  };
}

init();
