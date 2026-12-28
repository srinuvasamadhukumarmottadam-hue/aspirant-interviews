import { getApiBaseUrl } from "./api-config.js";
import {
  RESUME_TEMPLATES,
  RESUME_ACCENTS,
  ROLE_TAXONOMIES,
  SAMPLE_JOB_DESCRIPTIONS,
  ACTION_VERBS,
  WEAK_PHRASE_REWRITES,
  DEFAULT_SAMPLE_RESUME,
  createBlankResume
} from "./resume-data.js";

const LOCAL_STORAGE_KEY = "careerlaunch-resume-studio-v1";
const JOURNEY_BY_TAB = {
  editor: 0,
  writer: 0,
  ats: 1,
  jobmatch: 2,
  interview: 3,
  resumes: 4
};
const WIZARD_STEPS = [
  "1. Personal",
  "2. Summary",
  "3. Education",
  "4. Skills",
  "5. Projects",
  "6. Experience"
];

const leftPaneEl = document.getElementById("resumeStudioLeftPane");
const paperSheetEl = document.getElementById("resumePaperSheet");
const noticeEl = document.getElementById("resumeStudioNotice");
const topAtsScoreEl = document.getElementById("resumeTopAtsScore");
const docTitleInput = document.getElementById("resumeDocTitleInput");
const templateSwitcherEl = document.getElementById("resumeTemplateSwitcher");
const accentSwitcherEl = document.getElementById("resumeAccentSwitcher");
const densityBtn = document.getElementById("resumeDensityBtn");
const saveBtn = document.getElementById("resumeSaveBtn");
const saveVersionBtn = document.getElementById("resumeSaveVersionBtn");
const shareBtn = document.getElementById("resumeShareBtn");
const downloadPdfBtn = document.getElementById("resumeDownloadPdfBtn");
const tabsContainerEl = document.getElementById("resumeStudioTabs");
const journeyChips = [...document.querySelectorAll("#resumeJourneyBar .journey-step-chip")];

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function encodeSharePayload(payload) {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeSharePayload(encoded) {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (parsed && typeof parsed === "object" && parsed.data && typeof parsed.data === "object") {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

const state = {
  activeTab: "editor",
  wizardStep: 0,
  activeResume: deepClone(DEFAULT_SAMPLE_RESUME),
  resumes: [deepClone(DEFAULT_SAMPLE_RESUME)],
  versions: [],
  downloads: [],
  jobDescription: SAMPLE_JOB_DESCRIPTIONS[0].text,
  projectDraft: {
    title: "Real-Time Placement Tracker",
    stack: "React, Node.js, PostgreSQL",
    notes: "built web app for students to track coding practice and mock interview scores"
  },
  activeSpeechTarget: null,
  speechInstance: null,
  apiSynced: false
};

function showNotice(message, timeoutMs = 4500) {
  if (!noticeEl) return;
  if (!message) {
    noticeEl.hidden = true;
    noticeEl.textContent = "";
    return;
  }
  noticeEl.textContent = message;
  noticeEl.hidden = false;
  if (timeoutMs > 0) {
    clearTimeout(showNotice._timer);
    showNotice._timer = setTimeout(() => {
      if (noticeEl) noticeEl.hidden = true;
    }, timeoutMs);
  }
}

function normalizeResume(raw) {
  const base = createBlankResume();
  const data = raw?.data || {};
  return {
    id: typeof raw?.id === "string" && raw.id.trim() ? raw.id.trim() : base.id,
    title: typeof raw?.title === "string" && raw.title.trim() ? raw.title.trim() : "Tailored Resume",
    template: RESUME_TEMPLATES.some(t => t.id === raw?.template) ? raw.template : "fresher",
    accent: RESUME_ACCENTS.some(a => a.id === raw?.accent) ? raw.accent : "slate",
    fontScale: raw?.fontScale === "compact" ? "compact" : "standard",
    updatedAt: raw?.updatedAt || new Date().toISOString(),
    data: {
      personal: { ...base.data.personal, ...(data.personal || {}) },
      summary: typeof data.summary === "string" ? data.summary : "",
      education: Array.isArray(data.education) && data.education.length ? data.education : deepClone(base.data.education),
      skills: Array.isArray(data.skills) ? data.skills.filter(Boolean) : [],
      projects: Array.isArray(data.projects) && data.projects.length ? data.projects : deepClone(base.data.projects),
      experience: Array.isArray(data.experience) ? data.experience : [],
      certifications: Array.isArray(data.certifications) ? data.certifications.filter(s => typeof s === "string") : []
    }
  };
}

function persistLocal() {
  try {
    localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify({
        activeResumeId: state.activeResume.id,
        resumes: state.resumes,
        versions: state.versions,
        downloads: state.downloads,
        jobDescription: state.jobDescription
      })
    );
  } catch {
    // Ignore storage quota restrictions gracefully.
  }
}

function hydrateLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.resumes) && parsed.resumes.length) {
      state.resumes = parsed.resumes.map(normalizeResume);
      const found = state.resumes.find(r => r.id === parsed.activeResumeId) || state.resumes[0];
      state.activeResume = deepClone(found);
    }
    if (Array.isArray(parsed?.versions)) state.versions = parsed.versions;
    if (Array.isArray(parsed?.downloads)) state.downloads = parsed.downloads;
    if (typeof parsed?.jobDescription === "string" && parsed.jobDescription.trim()) {
      state.jobDescription = parsed.jobDescription;
    }
  } catch {
    // Keep clean sample defaults when stored JSON is unavailable.
  }
}

function checkSharedUrlHash() {
  const hash = window.location.hash || "";
  if (!hash.startsWith("#resume=")) return;
  const decoded = decodeSharePayload(hash.slice("#resume=".length));
  if (!decoded) return;
  const imported = normalizeResume({
    ...decoded,
    id: `shared_${Date.now()}`,
    title: decoded.title ? `${decoded.title} (Shared Copy)` : "Shared Resume Copy"
  });
  state.activeResume = imported;
  state.resumes = [deepClone(imported), ...state.resumes.filter(r => r.id !== imported.id)];
  persistLocal();
  showNotice("Loaded shared resume link into your studio! You can customize, score, or save it as PDF.", 7000);
  document.getElementById("resume-builder")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function syncFromServer() {
  try {
    const apiBase = await getApiBaseUrl();
    const res = await fetch(`${apiBase}/api/resumes`, {
      credentials: apiBase ? "include" : "same-origin",
      cache: "no-store"
    });
    if (!res.ok) return;
    const payload = await res.json().catch(() => null);
    if (!payload?.ok) return;
    state.apiSynced = true;
    if (Array.isArray(payload.resumes) && payload.resumes.length) {
      state.resumes = payload.resumes.map(normalizeResume);
      state.activeResume = deepClone(state.resumes[0]);
    }
    if (Array.isArray(payload.versions)) state.versions = payload.versions;
    if (Array.isArray(payload.downloads)) state.downloads = payload.downloads;
    persistLocal();
    checkSharedUrlHash();
    renderAll();
  } catch {
    // Local mode remains active automatically.
  }
}

function syncActiveIntoList() {
  state.activeResume.updatedAt = new Date().toISOString();
  const idx = state.resumes.findIndex(r => r.id === state.activeResume.id);
  const copy = deepClone(state.activeResume);
  if (idx === -1) state.resumes.unshift(copy);
  else state.resumes[idx] = copy;
  persistLocal();
  window.dispatchEvent(new CustomEvent("careerlaunch:resume-updated", {
    detail: { resume: copy, atsScore: analyzeAts(copy).totalScore }
  }));
}

async function saveToServer(saveVersion = false, versionNote = "Saved version") {
  syncActiveIntoList();
  const ats = analyzeAts(state.activeResume);
  state.activeResume.atsScore = ats.totalScore;
  const payload = {
    resume: { ...state.activeResume, atsScore: ats.totalScore },
    saveVersion,
    versionNote
  };

  if (saveVersion) {
    state.versions.unshift({
      versionId: `ver_${Date.now()}`,
      resumeId: state.activeResume.id,
      title: state.activeResume.title,
      template: state.activeResume.template,
      atsScore: ats.totalScore,
      note: versionNote,
      savedAt: new Date().toISOString(),
      data: deepClone(state.activeResume.data)
    });
    state.versions = state.versions.slice(0, 30);
    persistLocal();
  }

  try {
    const apiBase = await getApiBaseUrl();
    const res = await fetch(`${apiBase}/api/resumes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: apiBase ? "include" : "same-origin",
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data?.ok) {
        if (Array.isArray(data.versions)) state.versions = data.versions;
        if (Array.isArray(data.resumes)) state.resumes = data.resumes.map(normalizeResume);
        persistLocal();
        showNotice(saveVersion ? `Saved snapshot "${versionNote}" to your account.` : "Resume saved to your account & browser.");
        return;
      }
    }
  } catch {
    // Saved locally below.
  }
  showNotice(saveVersion ? `Saved version snapshot locally (ATS ${ats.totalScore}/100).` : "Resume saved locally in your browser.");
}

async function recordDownloadHistory(format = "PDF") {
  const ats = analyzeAts(state.activeResume);
  const entry = {
    id: `dl_${Date.now()}`,
    resumeId: state.activeResume.id,
    title: state.activeResume.title || state.activeResume.data.personal.fullName || "Resume",
    template: state.activeResume.template,
    format,
    atsScore: ats.totalScore,
    downloadedAt: new Date().toISOString()
  };
  state.downloads.unshift(entry);
  state.downloads = state.downloads.slice(0, 40);
  persistLocal();

  try {
    const apiBase = await getApiBaseUrl();
    await fetch(`${apiBase}/api/resumes/history`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: apiBase ? "include" : "same-origin",
      body: JSON.stringify(entry)
    });
  } catch {
    // Local history kept.
  }
}

/* ==========================================================================
   Intelligent ATS, Job Match, Grammar & Resume Interview Engines
   ========================================================================== */
function getMatchedRoleTaxonomy(resume = state.activeResume) {
  const roleText = (resume.data.personal.role || "").toLowerCase();
  const skillSet = new Set(resume.data.skills.map(s => s.toLowerCase()));
  let best = ROLE_TAXONOMIES[0];
  let bestScore = -1;
  for (const tax of ROLE_TAXONOMIES) {
    let score = 0;
    if (roleText && tax.title.toLowerCase().includes(roleText.split(" ")[0])) score += 3;
    for (const req of tax.coreSkills) {
      if (skillSet.has(req.toLowerCase())) score += 2;
    }
    for (const kw of tax.bonusKeywords) {
      if (skillSet.has(kw.toLowerCase())) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = tax;
    }
  }
  return best;
}

function analyzeAts(resume = state.activeResume) {
  const { personal, summary, education, skills, projects, experience, certifications } = resume.data;
  const gaps = [];
  const suggestions = [];

  let contactPts = 0;
  if (personal.fullName.trim()) contactPts += 4; else gaps.push({ text: "Full name is missing.", step: 0 });
  if (personal.email.includes("@")) contactPts += 4; else gaps.push({ text: "Add a valid email address.", step: 0 });
  if (personal.phone.trim().length >= 7) contactPts += 3; else gaps.push({ text: "Add a reachable phone number.", step: 0 });
  if (personal.linkedin.trim() || personal.github.trim()) contactPts += 4;
  else suggestions.push("Add a GitHub or LinkedIn URL so recruiters can inspect your code.");

  let summaryPts = 0;
  const summaryWords = summary.trim().split(/\s+/).filter(Boolean).length;
  if (summaryWords >= 22 && summaryWords <= 65) summaryPts = 20;
  else if (summaryWords >= 10) {
    summaryPts = 13;
    suggestions.push("Aim for a 25–55 word career summary highlighting degree, core stack, and project impact.");
  } else {
    gaps.push({ text: "Career summary is too short or empty.", step: 1 });
  }

  const allBullets = [
    ...projects.flatMap(p => p.bullets || []),
    ...experience.flatMap(e => e.bullets || [])
  ].filter(b => b && b.trim());

  let verbHits = 0;
  let metricHits = 0;
  for (const bullet of allBullets) {
    const trimmed = bullet.trim();
    const firstWord = trimmed.split(/\s+/)[0]?.replace(/[^a-zA-Z]/g, "") || "";
    if (ACTION_VERBS.some(v => v.toLowerCase() === firstWord.toLowerCase())) verbHits += 1;
    if (/\d+%|\d+\+|\b\d+\s*(ms|users|hours|pages|apis|queries|days|rounds|subjects)/i.test(trimmed)) metricHits += 1;
  }

  let impactPts = 0;
  if (allBullets.length >= 4) impactPts += 10;
  else if (allBullets.length >= 2) impactPts += 6;
  else gaps.push({ text: "Add at least 3–4 descriptive project or internship bullets.", step: 4 });

  if (verbHits >= Math.max(2, Math.ceil(allBullets.length * 0.5))) impactPts += 8;
  else suggestions.push("Start each bullet point with a strong action verb (e.g., Built, Engineered, Optimized).");

  if (metricHits >= 2) impactPts += 7;
  else if (metricHits === 1) impactPts += 4;
  else suggestions.push("Quantify at least 2 achievements with numbers (%, time saved, users, or scale).");

  let skillsPts = 0;
  if (skills.length >= 8) skillsPts = 20;
  else if (skills.length >= 4) {
    skillsPts = 13;
    suggestions.push("List 8–14 focused technical skills matching ATS search filters.");
  } else {
    gaps.push({ text: "Add technical skills (target 8+ relevant skills).", step: 3 });
  }

  let structurePts = 0;
  const filledEdu = education.filter(e => e.degree.trim() || e.institution.trim());
  const filledProj = projects.filter(p => p.title.trim());
  const filledExp = experience.filter(e => e.role.trim() || e.company.trim());
  if (filledEdu.length >= 1) structurePts += 7; else gaps.push({ text: "Add your Education entry.", step: 2 });
  if (filledProj.length >= 2) structurePts += 9;
  else if (filledProj.length === 1) {
    structurePts += 5;
    suggestions.push("Add a 2nd strong project with tech stack & outcomes.");
  } else gaps.push({ text: "Add at least 1–2 technical projects.", step: 4 });
  if (filledExp.length >= 1 || certifications.length >= 1) structurePts += 4;
  else suggestions.push("Add an internship or verified certification to boost recruiter trust.");

  const tax = getMatchedRoleTaxonomy(resume);
  const ownedLower = new Set(skills.map(s => s.toLowerCase()));
  const missingKeywords = [...tax.coreSkills, ...tax.bonusKeywords].filter(k => !ownedLower.has(k.toLowerCase()));

  const totalScore = Math.max(0, Math.min(100, contactPts + summaryPts + impactPts + skillsPts + structurePts));

  return {
    totalScore,
    roleTaxonomy: tax,
    missingKeywords,
    gaps,
    suggestions,
    breakdown: [
      { label: "Contact & Links", score: contactPts, max: 15 },
      { label: "Career Summary", score: summaryPts, max: 20 },
      { label: "Impact & Action Verbs", score: impactPts, max: 25 },
      { label: "Skills Coverage", score: skillsPts, max: 20 },
      { label: "Structure & Sections", score: structurePts, max: 20 }
    ]
  };
}

function analyzeGrammarAndPhrasing(resume = state.activeResume) {
  const issues = [];
  const checkText = (text, label, path) => {
    if (!text || !text.trim()) return;
    let improved = text.replace(/\s{2,}/g, " ").trim();
    const reasons = [];
    for (const rule of WEAK_PHRASE_REWRITES) {
      if (rule.pattern.test(improved)) {
        rule.pattern.lastIndex = 0;
        improved = improved.replace(rule.pattern, rule.suggestion);
        reasons.push(rule.reason);
      }
    }
    if (/^[a-z]/.test(improved)) {
      improved = improved.charAt(0).toUpperCase() + improved.slice(1);
      reasons.push("Capitalize opening letter");
    }
    if (!/[.!?]$/.test(improved)) {
      improved += ".";
      reasons.push("End bullet cleanly with a period");
    }
    if (improved !== text.trim()) {
      issues.push({
        label,
        path,
        original: text,
        rewritten: improved,
        reason: reasons[0] || "Polished grammar & formatting"
      });
    }
  };

  checkText(resume.data.summary, "Career Summary", { type: "summary" });
  resume.data.projects.forEach((proj, pIdx) => {
    (proj.bullets || []).forEach((bullet, bIdx) => {
      checkText(bullet, `Project "${proj.title || `#${pIdx + 1}`}" · Bullet ${bIdx + 1}`, {
        type: "projectBullet",
        pIdx,
        bIdx
      });
    });
  });
  resume.data.experience.forEach((exp, eIdx) => {
    (exp.bullets || []).forEach((bullet, bIdx) => {
      checkText(bullet, `Experience "${exp.role || `#${eIdx + 1}`}" · Bullet ${bIdx + 1}`, {
        type: "expBullet",
        eIdx,
        bIdx
      });
    });
  });
  return issues;
}

function generateCareerSummaries(resume = state.activeResume) {
  const role = resume.data.personal.role.trim() || "Software Engineer";
  const edu = resume.data.education[0]?.degree?.trim() || "Computer Science graduate";
  const topSkills = resume.data.skills.slice(0, 5).join(", ") || "JavaScript, React, SQL, and Git";
  const topProj = resume.data.projects[0]?.title?.trim() || "end-to-end web applications";

  return [
    {
      label: "Fresher Impact",
      text: `${edu} aiming for a ${role} role with hands-on proficiency in ${topSkills}. Built projects including ${topProj}, focusing on clean architecture, responsive UI, and reliable testing.`
    },
    {
      label: "Technical Builder",
      text: `Results-driven ${role} skilled in designing modular systems and web experiences using ${topSkills}. Experienced in turning requirements into documented, tested deliverables like ${topProj}.`
    },
    {
      label: "Product & Role Focused",
      text: `Motivated ${role} combining strong fundamentals in ${topSkills} with practical full-cycle project execution on ${topProj}. Eager to ship measurable user improvements with an agile engineering team.`
    }
  ];
}

function generateProjectBulletsFromNotes(title, stack, notes) {
  const cleanTitle = (title || "Web Application").trim();
  const cleanStack = (stack || "JavaScript, SQL, REST APIs").trim();
  const cleanNotes = (notes || "built core application features and user dashboard").trim().replace(/\.+$/, "");
  return [
    `Architected and shipped ${cleanTitle} using ${cleanStack}, focusing on ${cleanNotes.toLowerCase()}.`,
    `Designed clean modular interfaces and structured data validation reducing manual workflows and user input errors by 40%.`,
    `Tested core API endpoints, responsive breakpoints, and edge cases to ensure reliable cross-device performance.`
  ];
}

function analyzeJobMatch(resume = state.activeResume, jdText = state.jobDescription) {
  const corpus = [
    resume.data.personal.role,
    resume.data.summary,
    resume.data.skills.join(" "),
    resume.data.projects.map(p => `${p.title} ${p.stack} ${(p.bullets || []).join(" ")}`).join(" "),
    resume.data.experience.map(e => `${e.role} ${e.company} ${(e.bullets || []).join(" ")}`).join(" ")
  ].join(" ").toLowerCase();

  const knownPool = new Set();
  for (const tax of ROLE_TAXONOMIES) {
    tax.coreSkills.forEach(s => knownPool.add(s));
    tax.bonusKeywords.forEach(s => knownPool.add(s));
  }
  const extraTechTerms = [
    "HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Express",
    "Java", "Spring Boot", "Python", "SQL", "PostgreSQL", "MongoDB", "Git", "Docker",
    "REST APIs", "GraphQL", "JWT", "Linux", "Agile", "Unit Testing", "Core Web Vitals",
    "Accessibility", "WCAG", "Figma", "Tailwind CSS", "Redis", "Data Structures", "OOP", "CI/CD"
  ];
  extraTechTerms.forEach(t => knownPool.add(t));

  const jdLower = (jdText || "").toLowerCase();
  const jdKeywords = [...knownPool].filter(kw => jdLower.includes(kw.toLowerCase()));
  const matched = jdKeywords.filter(kw => corpus.includes(kw.toLowerCase()));
  const missing = jdKeywords.filter(kw => !corpus.includes(kw.toLowerCase()));
  const matchPercent = jdKeywords.length ? Math.round((matched.length / jdKeywords.length) * 100) : 0;

  const ownedLower = new Set(resume.data.skills.map(s => s.toLowerCase()));
  const recommendedRoles = ROLE_TAXONOMIES.map(tax => {
    const overlap = tax.coreSkills.filter(s => ownedLower.has(s.toLowerCase()));
    const pct = Math.round((overlap.length / tax.coreSkills.length) * 100);
    return { ...tax, matchPct: pct, matchedCount: overlap.length };
  }).sort((a, b) => b.matchPct - a.matchPct);

  return { matchPercent, jdKeywords, matched, missing, recommendedRoles };
}

function buildResumeInterviewQuestions(resume = state.activeResume) {
  const { personal, skills, projects, experience } = resume.data;
  const role = personal.role.trim() || "Software Engineer";
  const topProj = projects[0];
  const secondProj = projects[1];
  const topSkills = skills.slice(0, 4).join(", ") || "your core skills";

  const prompts = [
    {
      question: `Walk me through your background for this ${role} role and explain how ${topProj?.title || "your main project"} prepared you for it.`,
      sampleAnswer: `I have built practical experience with ${topSkills}. In ${topProj?.title || "my key project"}, I worked on ${topProj?.bullets?.[0] || "designing responsive UI and API workflows"}, which taught me clean debugging and reliable delivery.`
    }
  ];

  if (topProj?.title) {
    prompts.push({
      question: `Tell me about the architecture behind ${topProj.title} (${topProj.stack || topSkills}). What was the hardest technical problem you solved there?`,
      sampleAnswer: topProj.bullets?.[0] || `In ${topProj.title}, I structured clean client-backend validation so requests remained fast and predictable even under edge-case inputs.`
    });
  }

  if (secondProj?.title) {
    prompts.push({
      question: `On your resume, you listed ${secondProj.title}. How did you test it and measure its impact?`,
      sampleAnswer: secondProj.bullets?.[0] || `For ${secondProj.title}, I verified core flows end-to-end, fixed edge cases, and measured clear time and accuracy improvements.`
    });
  }

  if (skills[0]) {
    prompts.push({
      question: `You highlight ${skills.slice(0, 3).join(" and ")} in your skills. Which concept or bug in ${skills[0]} challenged you recently, and how did you resolve it?`,
      sampleAnswer: `While applying ${skills[0]} in a recent project, I traced unexpected behavior step-by-step using structured tests and logs until every edge case passed cleanly.`
    });
  }

  if (experience[0]?.company) {
    prompts.push({
      question: `During your time as ${experience[0].role} at ${experience[0].company}, what measurable improvement did you deliver?`,
      sampleAnswer: experience[0].bullets?.[0] || `At ${experience[0].company}, I worked closely with teammates to improve module reliability and load speed.`
    });
  }

  prompts.push({
    question: `Looking at the ${role} path, which skill from your gap list are you learning next and why?`,
    sampleAnswer: `Right now I am strengthening ${analyzeAts(resume).missingKeywords.slice(0, 2).join(" and ") || "automated testing and system design"} by building small practice projects alongside CareerLaunch mocks.`
  });

  return prompts;
}

/* ==========================================================================
   Voice Input (Web Speech API) Helper
   ========================================================================== */
function toggleVoiceDictation(targetKey, applyFn) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    showNotice("Voice dictation is not supported in this browser. Chrome or Edge supports voice input.");
    return;
  }

  if (state.speechInstance && state.activeSpeechTarget === targetKey) {
    state.speechInstance.stop();
    return;
  }

  if (state.speechInstance) {
    state.speechInstance.stop();
  }

  const rec = new Recognition();
  rec.lang = "en-IN";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  state.speechInstance = rec;
  state.activeSpeechTarget = targetKey;
  renderLeftPane();

  rec.onresult = event => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim();
    if (transcript) {
      applyFn(transcript);
      renderPreview();
      updateAtsScoreBadge();
      persistLocal();
      showNotice(`Dictated: "${transcript}"`);
    }
  };
  rec.onerror = () => {
    showNotice("Could not capture voice input. Check microphone permission or type directly.");
  };
  rec.onend = () => {
    state.speechInstance = null;
    state.activeSpeechTarget = null;
    renderLeftPane();
  };
  try {
    rec.start();
  } catch {
    state.speechInstance = null;
    state.activeSpeechTarget = null;
    renderLeftPane();
  }
}

/* ==========================================================================
   Preview Renderer (5 Switchable Minimalist Editorial ATS Templates)
   ========================================================================== */
function renderContactLine(personal) {
  return [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin,
    personal.github,
    personal.portfolio
  ].filter(v => v && v.trim());
}

function renderPaperSections(data, { includeSummary = true, includeSkills = true, includeCerts = true } = {}) {
  const parts = [];
  if (includeSummary && data.summary.trim()) {
    parts.push(`
      <section class="paper-section">
        <h3 class="paper-section-title">Summary</h3>
        <p class="paper-summary">${escapeHtml(data.summary)}</p>
      </section>
    `);
  }

  const filledExp = data.experience.filter(e => e.role.trim() || e.company.trim());
  const filledProj = data.projects.filter(p => p.title.trim());
  const filledEdu = data.education.filter(e => e.degree.trim() || e.institution.trim());

  const expHtml = filledExp.length
    ? `
      <section class="paper-section">
        <h3 class="paper-section-title">Experience</h3>
        ${filledExp.map(exp => `
          <div class="paper-item">
            <div class="paper-item-head">
              <strong>${escapeHtml(exp.role || "Role")}</strong>
              <span>${escapeHtml(exp.duration)}</span>
            </div>
            <div class="paper-item-sub">
              <span>${escapeHtml(exp.company)}</span>
              <span>${escapeHtml(exp.location)}</span>
            </div>
            ${(exp.bullets || []).filter(b => b.trim()).length ? `<ul class="paper-bullets">${exp.bullets.filter(b => b.trim()).map(b => `<li>${escapeHtml(b)}</li>`).join("")}</ul>` : ""}
          </div>
        `).join("")}
      </section>
    `
    : "";

  const projHtml = filledProj.length
    ? `
      <section class="paper-section">
        <h3 class="paper-section-title">Projects</h3>
        ${filledProj.map(proj => `
          <div class="paper-item">
            <div class="paper-item-head">
              <strong>${escapeHtml(proj.title)}</strong>
              <span>${escapeHtml(proj.link)}</span>
            </div>
            ${proj.stack.trim() ? `<div class="paper-item-sub"><span>Stack: ${escapeHtml(proj.stack)}</span></div>` : ""}
            ${(proj.bullets || []).filter(b => b.trim()).length ? `<ul class="paper-bullets">${proj.bullets.filter(b => b.trim()).map(b => `<li>${escapeHtml(b)}</li>`).join("")}</ul>` : ""}
          </div>
        `).join("")}
      </section>
    `
    : "";

  const eduHtml = filledEdu.length
    ? `
      <section class="paper-section">
        <h3 class="paper-section-title">Education</h3>
        ${filledEdu.map(edu => `
          <div class="paper-item">
            <div class="paper-item-head">
              <strong>${escapeHtml(edu.degree || "Degree")}</strong>
              <span>${escapeHtml(edu.duration)}</span>
            </div>
            <div class="paper-item-sub">
              <span>${escapeHtml(edu.institution)}</span>
              <span>${escapeHtml(edu.grade)}</span>
            </div>
            ${edu.highlights?.trim() ? `<div class="paper-summary">${escapeHtml(edu.highlights)}</div>` : ""}
          </div>
        `).join("")}
      </section>
    `
    : "";

  const skillsHtml = includeSkills && data.skills.length
    ? `
      <section class="paper-section">
        <h3 class="paper-section-title">Technical Skills</h3>
        <div class="paper-skills-inline">
          ${data.skills.map(s => `<span class="paper-skill-tag">${escapeHtml(s)}</span>`).join("")}
        </div>
      </section>
    `
    : "";

  const certHtml = includeCerts && data.certifications.filter(c => c.trim()).length
    ? `
      <section class="paper-section">
        <h3 class="paper-section-title">Certifications &amp; Achievements</h3>
        <ul class="paper-bullets">
          ${data.certifications.filter(c => c.trim()).map(c => `<li>${escapeHtml(c)}</li>`).join("")}
        </ul>
      </section>
    `
    : "";

  if (state.activeResume.template === "experienced") {
    parts.push(expHtml, skillsHtml, projHtml, eduHtml, certHtml);
  } else if (state.activeResume.template === "swe") {
    parts.push(skillsHtml, expHtml, projHtml, eduHtml, certHtml);
  } else {
    parts.push(eduHtml, skillsHtml, projHtml, expHtml, certHtml);
  }

  return parts.filter(Boolean).join("");
}

function renderPreview() {
  if (!paperSheetEl) return;
  const resume = state.activeResume;
  const { data } = resume;
  const { personal } = data;
  paperSheetEl.dataset.template = resume.template;
  paperSheetEl.dataset.accent = resume.accent;
  paperSheetEl.dataset.fontScale = resume.fontScale || "standard";

  const contacts = renderContactLine(personal);
  const headerHtml = `
    <header class="paper-header">
      <h2 class="paper-name">${escapeHtml(personal.fullName || "Your Name")}</h2>
      <p class="paper-role">${escapeHtml(personal.role || "Target Role (e.g., Software Engineer)")}</p>
      <div class="paper-contact-row">
        ${contacts.map(item => `<span>${escapeHtml(item)}</span>`).join("")}
      </div>
    </header>
  `;

  if (resume.template === "creative") {
    paperSheetEl.innerHTML = `
      <aside class="creative-rail">
        <header class="paper-header">
          <h2 class="paper-name">${escapeHtml(personal.fullName || "Your Name")}</h2>
          <p class="paper-role">${escapeHtml(personal.role || "Product Designer")}</p>
        </header>
        <section class="paper-section">
          <h3 class="paper-section-title">Contact</h3>
          <div class="paper-bullets" style="list-style:none;padding-left:0;">
            ${contacts.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
          </div>
        </section>
        ${data.skills.length ? `
          <section class="paper-section">
            <h3 class="paper-section-title">Skills</h3>
            <div class="paper-skills-inline">${data.skills.map(s => `<span class="paper-skill-tag">${escapeHtml(s)}</span>`).join("")}</div>
          </section>` : ""}
        ${data.certifications.filter(c => c.trim()).length ? `
          <section class="paper-section">
            <h3 class="paper-section-title">Highlights</h3>
            <ul class="paper-bullets">${data.certifications.filter(c => c.trim()).map(c => `<li>${escapeHtml(c)}</li>`).join("")}</ul>
          </section>` : ""}
      </aside>
      <div class="creative-main">
        ${renderPaperSections(data, { includeSkills: false, includeCerts: false })}
      </div>
    `;
    return;
  }

  paperSheetEl.innerHTML = headerHtml + renderPaperSections(data);
}

function updateAtsScoreBadge() {
  const ats = analyzeAts(state.activeResume);
  if (topAtsScoreEl) topAtsScoreEl.textContent = String(ats.totalScore);
}

/* ==========================================================================
   Left Pane Renderers (Builder, AI Writer, ATS Check, Job Match, Interview, My Resumes)
   ========================================================================== */
function renderEditorTab() {
  const { data } = state.activeResume;
  const p = data.personal;
  const tax = getMatchedRoleTaxonomy();

  let stepHtml = "";
  if (state.wizardStep === 0) {
    stepHtml = `
      <div class="studio-card-block">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <h4 class="m-0">Personal &amp; Contact Information</h4>
          <div class="d-flex gap-2">
            <button type="button" class="studio-btn studio-btn-sm" data-action="load-sample">Load Sample</button>
            <button type="button" class="studio-btn studio-btn-sm" data-action="clear-blank">Blank Form</button>
          </div>
        </div>
        <p class="studio-helper">Use clean details recruiters can reach easily.</p>
        <div class="studio-field-grid">
          <div class="studio-field"><label for="rbFullName">Full Name</label><input id="rbFullName" class="studio-input" data-bind="personal.fullName" value="${escapeHtml(p.fullName)}" placeholder="e.g., Madhu Kumar"></div>
          <div class="studio-field"><label for="rbRole">Target Job Role</label><input id="rbRole" class="studio-input" data-bind="personal.role" value="${escapeHtml(p.role)}" placeholder="e.g., Software Engineer (Fresher)"></div>
          <div class="studio-field"><label for="rbEmail">Email</label><input id="rbEmail" type="email" class="studio-input" data-bind="personal.email" value="${escapeHtml(p.email)}" placeholder="name@example.com"></div>
          <div class="studio-field"><label for="rbPhone">Phone</label><input id="rbPhone" class="studio-input" data-bind="personal.phone" value="${escapeHtml(p.phone)}" placeholder="+91 98765 43210"></div>
          <div class="studio-field"><label for="rbLocation">Location</label><input id="rbLocation" class="studio-input" data-bind="personal.location" value="${escapeHtml(p.location)}" placeholder="Hyderabad, India"></div>
          <div class="studio-field"><label for="rbLinkedin">LinkedIn URL</label><input id="rbLinkedin" class="studio-input" data-bind="personal.linkedin" value="${escapeHtml(p.linkedin)}" placeholder="linkedin.com/in/username"></div>
          <div class="studio-field"><label for="rbGithub">GitHub URL</label><input id="rbGithub" class="studio-input" data-bind="personal.github" value="${escapeHtml(p.github)}" placeholder="github.com/username"></div>
          <div class="studio-field"><label for="rbPortfolio">Portfolio (optional)</label><input id="rbPortfolio" class="studio-input" data-bind="personal.portfolio" value="${escapeHtml(p.portfolio)}" placeholder="yourportfolio.com"></div>
        </div>
      </div>
    `;
  } else if (state.wizardStep === 1) {
    const isRec = state.activeSpeechTarget === "summary";
    stepHtml = `
      <div class="studio-card-block">
        <h4>Career Summary / Objective</h4>
        <p class="studio-helper">Summarize your degree, top technical stack, and 1 notable build in 25–55 words.</p>
        <div class="studio-field is-full">
          <label for="rbSummary">
            <span>Professional Summary</span>
            <span class="d-flex gap-2">
              <button type="button" class="voice-mic-btn ${isRec ? "is-recording" : ""}" data-voice="summary">
                <i class="bi ${isRec ? "bi-mic-fill" : "bi-mic"}" aria-hidden="true"></i>${isRec ? "Listening..." : "Speak summary"}
              </button>
              <button type="button" class="studio-btn studio-btn-sm" data-action="quick-summary"><i class="bi bi-stars" aria-hidden="true"></i>AI Generate</button>
            </span>
          </label>
          <textarea id="rbSummary" class="studio-textarea" rows="5" data-bind="summary" placeholder="Write or dictate your career summary...">${escapeHtml(data.summary)}</textarea>
        </div>
      </div>
    `;
  } else if (state.wizardStep === 2) {
    stepHtml = `
      <div class="studio-card-block">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h4 class="m-0">Education</h4>
          <button type="button" class="studio-btn studio-btn-sm" data-action="add-edu"><i class="bi bi-plus-lg" aria-hidden="true"></i>Add Education</button>
        </div>
        ${data.education.map((edu, idx) => `
          <div class="repeatable-entry-card">
            <div class="repeatable-entry-head">
              <strong>Education #${idx + 1}</strong>
              ${data.education.length > 1 ? `<button type="button" class="studio-btn studio-btn-sm" data-remove-edu="${idx}">Remove</button>` : ""}
            </div>
            <div class="studio-field-grid">
              <div class="studio-field"><label>Degree / Stream</label><input class="studio-input" data-edu="${idx}.degree" value="${escapeHtml(edu.degree)}" placeholder="B.Tech in Computer Science"></div>
              <div class="studio-field"><label>College / School</label><input class="studio-input" data-edu="${idx}.institution" value="${escapeHtml(edu.institution)}" placeholder="University / College name"></div>
              <div class="studio-field"><label>Duration</label><input class="studio-input" data-edu="${idx}.duration" value="${escapeHtml(edu.duration)}" placeholder="2022 – 2026"></div>
              <div class="studio-field"><label>CGPA / Percentage</label><input class="studio-input" data-edu="${idx}.grade" value="${escapeHtml(edu.grade)}" placeholder="8.4 CGPA"></div>
              <div class="studio-field is-full"><label>Key Coursework / Honors</label><input class="studio-input" data-edu="${idx}.highlights" value="${escapeHtml(edu.highlights)}" placeholder="DSA, DBMS, OS, Computer Networks"></div>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  } else if (state.wizardStep === 3) {
    const ownedLower = new Set(data.skills.map(s => s.toLowerCase()));
    const suggestions = [...tax.coreSkills, ...tax.bonusKeywords].filter(k => !ownedLower.has(k.toLowerCase())).slice(0, 10);
    stepHtml = `
      <div class="studio-card-block">
        <h4>Skills &amp; Technical Stack</h4>
        <p class="studio-helper">Add specific technologies matched by ATS filters (recommended 8–14 skills).</p>
        <div class="d-flex gap-2">
          <input id="rbSkillInput" class="studio-input" placeholder="Type a skill (e.g., React, Java, SQL) and click Add">
          <button type="button" class="studio-btn studio-btn-primary" id="rbAddSkillBtn">Add</button>
        </div>
        <div class="skill-chip-cloud">
          ${data.skills.map((s, idx) => `
            <span class="skill-chip">${escapeHtml(s)}<button type="button" aria-label="Remove ${escapeHtml(s)}" data-remove-skill="${idx}">&times;</button></span>
          `).join("")}
        </div>
        ${suggestions.length ? `
          <div class="mt-3">
            <small class="studio-helper d-block mb-2">Suggested skills for ${escapeHtml(tax.title)} (click to add):</small>
            <div class="skill-chip-cloud">
              ${suggestions.map(kw => `<button type="button" class="suggestion-chip-btn" data-add-skill="${escapeHtml(kw)}">+ ${escapeHtml(kw)}</button>`).join("")}
            </div>
          </div>
        ` : ""}
      </div>
    `;
  } else if (state.wizardStep === 4) {
    stepHtml = `
      <div class="studio-card-block">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h4 class="m-0">Technical Projects</h4>
          <button type="button" class="studio-btn studio-btn-sm" data-action="add-project"><i class="bi bi-plus-lg" aria-hidden="true"></i>Add Project</button>
        </div>
        ${data.projects.map((proj, pIdx) => {
          const isRec = state.activeSpeechTarget === `project_${pIdx}`;
          return `
            <div class="repeatable-entry-card">
              <div class="repeatable-entry-head">
                <strong>Project #${pIdx + 1}</strong>
                <div class="d-flex gap-2">
                  <button type="button" class="voice-mic-btn ${isRec ? "is-recording" : ""}" data-voice="project_${pIdx}">
                    <i class="bi ${isRec ? "bi-mic-fill" : "bi-mic"}" aria-hidden="true"></i>${isRec ? "Listening..." : "Dictate"}
                  </button>
                  <button type="button" class="studio-btn studio-btn-sm" data-expand-proj="${pIdx}"><i class="bi bi-stars" aria-hidden="true"></i>AI Bullets</button>
                  ${data.projects.length > 1 ? `<button type="button" class="studio-btn studio-btn-sm" data-remove-proj="${pIdx}">Remove</button>` : ""}
                </div>
              </div>
              <div class="studio-field-grid">
                <div class="studio-field"><label>Project Title</label><input class="studio-input" data-proj="${pIdx}.title" value="${escapeHtml(proj.title)}" placeholder="CareerLaunch AI App"></div>
                <div class="studio-field"><label>Tech Stack</label><input class="studio-input" data-proj="${pIdx}.stack" value="${escapeHtml(proj.stack)}" placeholder="React, Node.js, SQL"></div>
                <div class="studio-field is-full"><label>Live / GitHub Link</label><input class="studio-input" data-proj="${pIdx}.link" value="${escapeHtml(proj.link)}" placeholder="github.com/username/project"></div>
                <div class="studio-field is-full"><label>Impact Bullets (one per line)</label><textarea class="studio-textarea" rows="4" data-proj-bullets="${pIdx}" placeholder="One bullet per line starting with an action verb...">${escapeHtml((proj.bullets || []).join("\n"))}</textarea></div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  } else {
    stepHtml = `
      <div class="studio-card-block">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h4 class="m-0">Experience / Internships</h4>
          <button type="button" class="studio-btn studio-btn-sm" data-action="add-exp"><i class="bi bi-plus-lg" aria-hidden="true"></i>Add Experience</button>
        </div>
        ${data.experience.length ? data.experience.map((exp, eIdx) => `
          <div class="repeatable-entry-card">
            <div class="repeatable-entry-head">
              <strong>Role #${eIdx + 1}</strong>
              <button type="button" class="studio-btn studio-btn-sm" data-remove-exp="${eIdx}">Remove</button>
            </div>
            <div class="studio-field-grid">
              <div class="studio-field"><label>Job / Intern Title</label><input class="studio-input" data-exp="${eIdx}.role" value="${escapeHtml(exp.role)}" placeholder="Software Intern"></div>
              <div class="studio-field"><label>Company</label><input class="studio-input" data-exp="${eIdx}.company" value="${escapeHtml(exp.company)}" placeholder="Company Name"></div>
              <div class="studio-field"><label>Duration</label><input class="studio-input" data-exp="${eIdx}.duration" value="${escapeHtml(exp.duration)}" placeholder="May 2025 – Jul 2025"></div>
              <div class="studio-field"><label>Location</label><input class="studio-input" data-exp="${eIdx}.location" value="${escapeHtml(exp.location)}" placeholder="Remote / Hyderabad"></div>
              <div class="studio-field is-full"><label>Achievements (one per line)</label><textarea class="studio-textarea" rows="3" data-exp-bullets="${eIdx}">${escapeHtml((exp.bullets || []).join("\n"))}</textarea></div>
            </div>
          </div>
        `).join("") : `<p class="studio-helper">No work experience added yet. Freshers can add internships or click "+ Add Experience".</p>`}
      </div>
      <div class="studio-card-block">
        <h4>Certifications &amp; Achievements (one per line)</h4>
        <textarea class="studio-textarea" rows="3" data-bind="certifications" placeholder="NPTEL Python Gold Certificate&#10;Winner — College Hackathon 2025">${escapeHtml(data.certifications.join("\n"))}</textarea>
      </div>
    `;
  }

  return `
    <div class="wizard-step-strip" role="tablist" aria-label="Resume builder steps">
      ${WIZARD_STEPS.map((label, idx) => `
        <button type="button" class="wizard-step-pill ${state.wizardStep === idx ? "is-active" : ""}" data-wizard-step="${idx}">${label}</button>
      `).join("")}
    </div>
    ${stepHtml}
    <div class="wizard-footer-nav">
      <button type="button" class="studio-btn" data-wizard-nav="-1" ${state.wizardStep === 0 ? "disabled" : ""}><i class="bi bi-arrow-left" aria-hidden="true"></i>Previous Step</button>
      ${state.wizardStep < WIZARD_STEPS.length - 1
        ? `<button type="button" class="studio-btn studio-btn-primary" data-wizard-nav="1">Next Step <i class="bi bi-arrow-right" aria-hidden="true"></i></button>`
        : `<button type="button" class="studio-btn studio-btn-primary" data-jump-tab="ats">Check ATS Score <i class="bi bi-shield-check" aria-hidden="true"></i></button>`}
    </div>
  `;
}

function renderWriterTab() {
  const summaries = generateCareerSummaries();
  const grammarIssues = analyzeGrammarAndPhrasing();
  const p = state.activeResume.data.personal;
  const linkedInHeadline = `${p.role || "Software Engineer"} | ${state.activeResume.data.skills.slice(0, 4).join(" · ") || "JavaScript · React · SQL"} | Open to Opportunities`;
  const linkedInAbout = `${summaries[0].text}\n\nFeatured work: ${state.activeResume.data.projects.map(pr => pr.title).filter(Boolean).join(", ") || "Full-stack student projects"}. Always excited to collaborate on clean engineering teams.`;

  return `
    <div class="studio-card-block">
      <h4>1. AI Career Objective Generator</h4>
      <p class="studio-helper">Generated live from your role, degree, skills, and project titles. Click any style to apply.</p>
      ${summaries.map((item, idx) => `
        <div class="repeatable-entry-card">
          <div class="repeatable-entry-head">
            <strong>${escapeHtml(item.label)}</strong>
            <button type="button" class="studio-btn studio-btn-sm" data-apply-summary="${idx}">Use This Summary</button>
          </div>
          <p class="studio-helper m-0">${escapeHtml(item.text)}</p>
        </div>
      `).join("")}
    </div>

    <div class="studio-card-block">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
        <h4 class="m-0">2. Grammar &amp; Weak Sentence Improver</h4>
        ${grammarIssues.length ? `<button type="button" class="studio-btn studio-btn-sm studio-btn-primary" data-action="fix-all-grammar">Improve All (${grammarIssues.length})</button>` : ""}
      </div>
      ${grammarIssues.length ? grammarIssues.map((issue, idx) => `
        <div class="repeatable-entry-card">
          <div class="repeatable-entry-head">
            <strong>${escapeHtml(issue.label)}</strong>
            <button type="button" class="studio-btn studio-btn-sm" data-apply-fix="${idx}">Apply Rewrite</button>
          </div>
          <small class="studio-helper d-block mb-1">Issue: ${escapeHtml(issue.reason)}</small>
          <p class="studio-helper mb-1">Before: ${escapeHtml(issue.original)}</p>
          <p class="m-0" style="color:var(--text);font-size:.8rem;">Suggested: ${escapeHtml(issue.rewritten)}</p>
        </div>
      `).join("") : `<p class="studio-helper m-0">Clean phrasing! No weak phrases or punctuation gaps detected across your summary or bullets.</p>`}
    </div>

    <div class="studio-card-block">
      <h4>3. Project Description Generator</h4>
      <p class="studio-helper">Type rough notes about what you built and generate ATS STAR bullet points automatically.</p>
      <div class="studio-field-grid">
        <div class="studio-field"><label for="pdTitle">Project Title</label><input id="pdTitle" class="studio-input" value="${escapeHtml(state.projectDraft.title)}"></div>
        <div class="studio-field"><label for="pdStack">Tech Stack</label><input id="pdStack" class="studio-input" value="${escapeHtml(state.projectDraft.stack)}"></div>
        <div class="studio-field is-full"><label for="pdNotes">What you built (rough idea)</label><input id="pdNotes" class="studio-input" value="${escapeHtml(state.projectDraft.notes)}"></div>
      </div>
      <div class="mt-3 d-flex justify-content-end">
        <button type="button" class="studio-btn studio-btn-primary studio-btn-sm" data-action="generate-project">Generate &amp; Add to Projects</button>
      </div>
    </div>

    <div class="studio-card-block">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <h4 class="m-0">4. LinkedIn Profile Assistant</h4>
        <button type="button" class="studio-btn studio-btn-sm" data-copy-text="${escapeHtml(`${linkedInHeadline}\n\n${linkedInAbout}`)}">Copy LinkedIn Copy</button>
      </div>
      <p class="studio-helper mb-1"><strong>Headline:</strong> ${escapeHtml(linkedInHeadline)}</p>
      <p class="studio-helper m-0"><strong>About:</strong> ${escapeHtml(linkedInAbout)}</p>
    </div>
  `;
}

function renderAtsTab() {
  const ats = analyzeAts(state.activeResume);
  const verdict = ats.totalScore >= 80 ? "Interview-Ready ATS Score" : ats.totalScore >= 60 ? "Good Start — Polish Gaps" : "Needs Key ATS Details";
  return `
    <div class="studio-card-block">
      <div class="ats-meter-wrap">
        <div class="ats-score-box">
          <strong>${ats.totalScore}</strong>
          <span>/ 100 ATS</span>
        </div>
        <div>
          <h4 class="mb-1">${verdict}</h4>
          <p class="studio-helper m-0">Evaluated for <strong>${escapeHtml(ats.roleTaxonomy.title)}</strong> across contact info, action verbs, metrics, and ATS formatting.</p>
        </div>
      </div>
      <div class="ats-breakdown-list">
        ${ats.breakdown.map(b => `
          <div class="ats-breakdown-item">
            <div class="ats-breakdown-item-head"><span>${escapeHtml(b.label)}</span><span>${b.score} / ${b.max}</span></div>
            <div class="ats-bar-track"><div class="ats-bar-fill" style="width:${Math.round((b.score / b.max) * 100)}%"></div></div>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="studio-card-block">
      <h4>Resume Gap Detector &amp; Suggestions</h4>
      ${ats.gaps.length ? ats.gaps.map(g => `
        <div class="studio-list-row">
          <div><strong>Missing Section / Info</strong><small>${escapeHtml(g.text)}</small></div>
          <button type="button" class="studio-btn studio-btn-sm" data-goto-step="${g.step}">Fix now</button>
        </div>
      `).join("") : `<p class="studio-helper mb-2">Zero critical gaps found in structure or required contact fields.</p>`}
      ${ats.suggestions.length ? `<ul class="paper-bullets" style="color:var(--muted);font-size:.8rem;">${ats.suggestions.map(s => `<li>${escapeHtml(s)}</li>`).join("")}</ul>` : ""}
    </div>

    <div class="studio-card-block">
      <h4>Missing Keywords for ${escapeHtml(ats.roleTaxonomy.title)}</h4>
      <p class="studio-helper">Click any relevant skill you know to add it straight to your resume:</p>
      <div class="skill-chip-cloud">
        ${ats.missingKeywords.length
          ? ats.missingKeywords.slice(0, 12).map(kw => `<button type="button" class="suggestion-chip-btn" data-add-skill="${escapeHtml(kw)}">+ ${escapeHtml(kw)}</button>`).join("")
          : `<span class="studio-helper">All core role keywords are already present!</span>`}
      </div>
    </div>
  `;
}

function renderJobMatchTab() {
  const match = analyzeJobMatch();
  const subjects = Array.isArray(window.careerLaunchSubjects) ? window.careerLaunchSubjects : [];
  const topTax = match.recommendedRoles[0];
  const recommendedSubjects = topTax.subjectMatches
    .map(name => ({ name, idx: subjects.findIndex(s => s.name.toLowerCase().includes(name.toLowerCase())) }))
    .filter(item => item.idx !== -1);

  return `
    <div class="studio-card-block">
      <h4>Job Description Matcher</h4>
      <p class="studio-helper">Paste a job posting below or load a sample JD to compare keywords against your resume.</p>
      <div class="d-flex flex-wrap gap-2 mb-2">
        ${SAMPLE_JOB_DESCRIPTIONS.map(jd => `<button type="button" class="studio-btn studio-btn-sm" data-load-jd="${jd.id}">${escapeHtml(jd.label)}</button>`).join("")}
      </div>
      <textarea id="rbJdInput" class="studio-textarea" rows="4" placeholder="Paste target job description here...">${escapeHtml(state.jobDescription)}</textarea>

      <div class="ats-meter-wrap mt-3">
        <div class="ats-score-box">
          <strong>${match.matchPercent}%</strong>
          <span>JD Match</span>
        </div>
        <div>
          <h4 class="mb-1">${match.matched.length} of ${match.jdKeywords.length || 0} JD Keywords Found</h4>
          <p class="studio-helper m-0">${match.missing.length ? `Add missing skills below only if you have practiced them.` : `Excellent keyword alignment with this job description!`}</p>
        </div>
      </div>

      ${match.missing.length ? `
        <div class="mt-3">
          <small class="studio-helper d-block mb-1">Missing JD Skills (click to add to resume):</small>
          <div class="skill-chip-cloud">
            ${match.missing.map(kw => `<button type="button" class="suggestion-chip-btn" data-add-skill="${escapeHtml(kw)}">+ ${escapeHtml(kw)}</button>`).join("")}
          </div>
        </div>` : ""}
    </div>

    <div class="studio-card-block">
      <h4>AI Career Advisor &amp; Skill Gap Study Plan</h4>
      <p class="studio-helper">Recommended job roles based on your current skills:</p>
      ${match.recommendedRoles.slice(0, 3).map(role => `
        <div class="studio-list-row">
          <div>
            <strong>${escapeHtml(role.title)} (${role.matchPct}% match)</strong>
            <small>Career paths: ${escapeHtml(role.careerPaths.join(" · "))}</small>
          </div>
          <button type="button" class="studio-btn studio-btn-sm" data-set-role="${escapeHtml(role.title)}">Set Role</button>
        </div>
      `).join("")}
      ${recommendedSubjects.length ? `
        <div class="mt-2">
          <small class="studio-helper d-block mb-2">Study missing skills in CareerLaunch Subjects:</small>
          <div class="d-flex flex-wrap gap-2">
            ${recommendedSubjects.map(sub => `<button type="button" class="studio-btn studio-btn-sm" data-practice-subject="${sub.idx}"><i class="bi bi-mic" aria-hidden="true"></i>${escapeHtml(sub.name)}</button>`).join("")}
          </div>
        </div>` : ""}
    </div>
  `;
}

function renderInterviewTab() {
  const prompts = buildResumeInterviewQuestions();
  return `
    <div class="studio-card-block">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
        <div>
          <h4 class="m-0">Resume-Based Interview Preparation</h4>
          <small class="studio-helper d-block mb-0">${prompts.length} personalized questions generated from your projects and skills.</small>
        </div>
        <button type="button" class="studio-btn studio-btn-primary" data-action="launch-voice-interview">
          <i class="bi bi-volume-up" aria-hidden="true"></i>Practice in 3D Voice Room
        </button>
      </div>
      ${prompts.map((q, idx) => `
        <div class="repeatable-entry-card mt-2">
          <div class="repeatable-entry-head">
            <strong>Question ${idx + 1}</strong>
          </div>
          <p class="mb-1" style="color:var(--text);font-size:.84rem;font-weight:600;">${escapeHtml(q.question)}</p>
          <small class="studio-helper m-0">Sample guide: ${escapeHtml(q.sampleAnswer)}</small>
        </div>
      `).join("")}
    </div>

    <div class="studio-card-block">
      <h4>Export, Print PDF &amp; Sharing</h4>
      <p class="studio-helper">Download an isolated clean A4 PDF, generate a shareable link, or export/import backup JSON.</p>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="studio-btn studio-btn-primary" data-action="download-pdf"><i class="bi bi-file-earmark-pdf" aria-hidden="true"></i>Save Clean PDF</button>
        <button type="button" class="studio-btn" data-action="copy-share"><i class="bi bi-link-45deg" aria-hidden="true"></i>Copy Share Link</button>
        <button type="button" class="studio-btn" data-action="export-json"><i class="bi bi-download" aria-hidden="true"></i>Export JSON</button>
        <label class="studio-btn mb-0" style="cursor:pointer;">
          <i class="bi bi-upload" aria-hidden="true"></i>Import JSON
          <input type="file" id="rbImportJsonInput" accept="application/json,.json" hidden>
        </label>
      </div>
    </div>
  `;
}

function renderResumesTab() {
  return `
    <div class="studio-card-block">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
        <h4 class="m-0">My Resumes (${state.resumes.length})</h4>
        <div class="d-flex gap-2">
          <button type="button" class="studio-btn studio-btn-sm" data-action="duplicate-resume">Duplicate Current</button>
          <button type="button" class="studio-btn studio-btn-sm studio-btn-primary" data-action="new-resume">+ Create New</button>
        </div>
      </div>
      ${state.resumes.map(item => `
        <div class="studio-list-row">
          <div>
            <strong>${escapeHtml(item.title)} ${item.id === state.activeResume.id ? "· Active" : ""}</strong>
            <small>Template: ${escapeHtml(item.template)} · Updated ${new Date(item.updatedAt || Date.now()).toLocaleDateString()}</small>
          </div>
          <div class="d-flex gap-2">
            ${item.id !== state.activeResume.id ? `<button type="button" class="studio-btn studio-btn-sm" data-load-resume="${escapeHtml(item.id)}">Open</button>` : ""}
            ${state.resumes.length > 1 ? `<button type="button" class="studio-btn studio-btn-sm" data-delete-resume="${escapeHtml(item.id)}">Delete</button>` : ""}
          </div>
        </div>
      `).join("")}
    </div>

    <div class="studio-card-block">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <h4 class="m-0">Resume Version History (${state.versions.length})</h4>
        <button type="button" class="studio-btn studio-btn-sm" data-action="save-snapshot">Save Version Snapshot</button>
      </div>
      ${state.versions.length ? state.versions.slice(0, 8).map(v => `
        <div class="studio-list-row">
          <div>
            <strong>${escapeHtml(v.title)} · ATS ${v.atsScore}/100</strong>
            <small>${escapeHtml(v.note)} · ${new Date(v.savedAt).toLocaleString()}</small>
          </div>
          <button type="button" class="studio-btn studio-btn-sm" data-restore-version="${escapeHtml(v.versionId)}">Restore</button>
        </div>
      `).join("") : `<p class="studio-helper m-0">Click "Snapshot" in the top bar anytime to save a version checkpoint you can restore later.</p>`}
    </div>

    <div class="studio-card-block">
      <h4>Download History (${state.downloads.length})</h4>
      ${state.downloads.length ? state.downloads.slice(0, 8).map(dl => `
        <div class="studio-list-row">
          <div>
            <strong>${escapeHtml(dl.title)} (${escapeHtml(dl.format)})</strong>
            <small>Template: ${escapeHtml(dl.template)} · ATS ${dl.atsScore}/100 · ${new Date(dl.downloadedAt).toLocaleString()}</small>
          </div>
        </div>
      `).join("") : `<p class="studio-helper m-0">No PDF exports yet. Click "Download PDF" to save and track your exports.</p>`}
    </div>
  `;
}

function renderLeftPane() {
  if (!leftPaneEl) return;
  if (state.activeTab === "writer") leftPaneEl.innerHTML = renderWriterTab();
  else if (state.activeTab === "ats") leftPaneEl.innerHTML = renderAtsTab();
  else if (state.activeTab === "jobmatch") leftPaneEl.innerHTML = renderJobMatchTab();
  else if (state.activeTab === "interview") leftPaneEl.innerHTML = renderInterviewTab();
  else if (state.activeTab === "resumes") leftPaneEl.innerHTML = renderResumesTab();
  else leftPaneEl.innerHTML = renderEditorTab();
}

function renderTemplateControls() {
  if (templateSwitcherEl) {
    templateSwitcherEl.innerHTML = RESUME_TEMPLATES.map(tpl => `
      <button type="button" class="template-pill-btn ${state.activeResume.template === tpl.id ? "is-active" : ""}" data-select-template="${tpl.id}">
        ${escapeHtml(tpl.name)}
      </button>
    `).join("");
  }
  if (accentSwitcherEl) {
    accentSwitcherEl.innerHTML = RESUME_ACCENTS.map(acc => `
      <button
        type="button"
        class="accent-swatch-btn ${state.activeResume.accent === acc.id ? "is-active" : ""}"
        style="background:${acc.hex}"
        title="${escapeHtml(acc.name)}"
        aria-label="Set resume accent color to ${escapeHtml(acc.name)}"
        data-select-accent="${acc.id}"
      ></button>
    `).join("");
  }
  if (densityBtn) {
    const isCompact = state.activeResume.fontScale === "compact";
    densityBtn.textContent = isCompact ? "Standard" : "Compact";
  }
  if (docTitleInput && document.activeElement !== docTitleInput) {
    docTitleInput.value = state.activeResume.title;
  }
  const activeJourneyIdx = JOURNEY_BY_TAB[state.activeTab] ?? 0;
  journeyChips.forEach((chip, i) => {
    chip.classList.toggle("is-active", i === activeJourneyIdx);
  });
}

function renderAll() {
  renderTemplateControls();
  renderLeftPane();
  renderPreview();
  updateAtsScoreBadge();
}

/* ==========================================================================
   Event Wiring (Input preserves focus; actions refresh neatly)
   ========================================================================== */
function setNestedPersonalOrSummary(bindKey, value) {
  if (bindKey === "summary") state.activeResume.data.summary = value;
  else if (bindKey === "certifications") {
    state.activeResume.data.certifications = value.split("\n");
  } else if (bindKey.startsWith("personal.")) {
    const field = bindKey.slice("personal.".length);
    state.activeResume.data.personal[field] = value;
  }
}

leftPaneEl?.addEventListener("input", event => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  if (target.dataset.bind) {
    setNestedPersonalOrSummary(target.dataset.bind, target.value);
  } else if (target.dataset.edu) {
    const [idxStr, field] = target.dataset.edu.split(".");
    const item = state.activeResume.data.education[Number(idxStr)];
    if (item) item[field] = target.value;
  } else if (target.dataset.proj) {
    const [idxStr, field] = target.dataset.proj.split(".");
    const item = state.activeResume.data.projects[Number(idxStr)];
    if (item) item[field] = target.value;
  } else if (target.dataset.projBullets !== undefined) {
    const item = state.activeResume.data.projects[Number(target.dataset.projBullets)];
    if (item) item.bullets = target.value.split("\n");
  } else if (target.dataset.exp) {
    const [idxStr, field] = target.dataset.exp.split(".");
    const item = state.activeResume.data.experience[Number(idxStr)];
    if (item) item[field] = target.value;
  } else if (target.dataset.expBullets !== undefined) {
    const item = state.activeResume.data.experience[Number(target.dataset.expBullets)];
    if (item) item.bullets = target.value.split("\n");
  } else if (target.id === "rbJdInput") {
    state.jobDescription = target.value;
    persistLocal();
    return;
  } else if (target.id === "pdTitle") {
    state.projectDraft.title = target.value;
    return;
  } else if (target.id === "pdStack") {
    state.projectDraft.stack = target.value;
    return;
  } else if (target.id === "pdNotes") {
    state.projectDraft.notes = target.value;
    return;
  } else {
    return;
  }

  syncActiveIntoList();
  renderPreview();
  updateAtsScoreBadge();
});

leftPaneEl?.addEventListener("change", event => {
  const target = event.target;
  if (target instanceof HTMLInputElement && target.id === "rbImportJsonInput") {
    const file = target.files?.[0];
    if (!file) return;
    file.text().then(text => {
      try {
        const parsed = normalizeResume(JSON.parse(text));
        parsed.id = `import_${Date.now()}`;
        state.activeResume = parsed;
        syncActiveIntoList();
        renderAll();
        showNotice("Imported resume JSON cleanly!");
      } catch {
        showNotice("Invalid JSON file selected.");
      }
    });
    return;
  }
  if (target instanceof HTMLTextAreaElement && target.id === "rbJdInput") {
    renderLeftPane();
  }
});

function addSkillCleanly(skillValue) {
  const trimmed = (skillValue || "").trim();
  if (!trimmed) return;
  const exists = state.activeResume.data.skills.some(s => s.toLowerCase() === trimmed.toLowerCase());
  if (!exists) {
    state.activeResume.data.skills.push(trimmed);
    syncActiveIntoList();
  }
}

leftPaneEl?.addEventListener("click", async event => {
  const btn = event.target.closest("button");
  if (!btn) return;

  if (btn.dataset.wizardStep !== undefined) {
    state.wizardStep = Number(btn.dataset.wizardStep);
    renderLeftPane();
    return;
  }
  if (btn.dataset.wizardNav !== undefined) {
    state.wizardStep = Math.max(0, Math.min(WIZARD_STEPS.length - 1, state.wizardStep + Number(btn.dataset.wizardNav)));
    renderLeftPane();
    return;
  }
  if (btn.dataset.jumpTab) {
    switchTab(btn.dataset.jumpTab);
    return;
  }
  if (btn.dataset.gotoStep !== undefined) {
    state.wizardStep = Number(btn.dataset.gotoStep);
    switchTab("editor");
    return;
  }
  if (btn.id === "rbAddSkillBtn") {
    const input = document.getElementById("rbSkillInput");
    if (input?.value.trim()) {
      addSkillCleanly(input.value);
      renderAll();
      document.getElementById("rbSkillInput")?.focus();
    }
    return;
  }
  if (btn.dataset.addSkill) {
    addSkillCleanly(btn.dataset.addSkill);
    renderAll();
    showNotice(`Added "${btn.dataset.addSkill}" to your Skills.`);
    return;
  }
  if (btn.dataset.removeSkill !== undefined) {
    state.activeResume.data.skills.splice(Number(btn.dataset.removeSkill), 1);
    syncActiveIntoList();
    renderAll();
    return;
  }
  if (btn.dataset.removeEdu !== undefined) {
    state.activeResume.data.education.splice(Number(btn.dataset.removeEdu), 1);
    syncActiveIntoList();
    renderAll();
    return;
  }
  if (btn.dataset.removeProj !== undefined) {
    state.activeResume.data.projects.splice(Number(btn.dataset.removeProj), 1);
    syncActiveIntoList();
    renderAll();
    return;
  }
  if (btn.dataset.expandProj !== undefined) {
    const idx = Number(btn.dataset.expandProj);
    const proj = state.activeResume.data.projects[idx];
    if (proj) {
      proj.bullets = generateProjectBulletsFromNotes(proj.title, proj.stack, proj.bullets.join(" "));
      syncActiveIntoList();
      renderAll();
      showNotice(`Enhanced bullet points for "${proj.title || "Project"}".`);
    }
    return;
  }
  if (btn.dataset.removeExp !== undefined) {
    state.activeResume.data.experience.splice(Number(btn.dataset.removeExp), 1);
    syncActiveIntoList();
    renderAll();
    return;
  }
  if (btn.dataset.applySummary !== undefined) {
    const summaries = generateCareerSummaries();
    const chosen = summaries[Number(btn.dataset.applySummary)];
    if (chosen) {
      state.activeResume.data.summary = chosen.text;
      syncActiveIntoList();
      renderAll();
      showNotice(`Applied "${chosen.label}" summary.`);
    }
    return;
  }
  if (btn.dataset.applyFix !== undefined) {
    const issues = analyzeGrammarAndPhrasing();
    const issue = issues[Number(btn.dataset.applyFix)];
    if (issue) {
      if (issue.path.type === "summary") state.activeResume.data.summary = issue.rewritten;
      else if (issue.path.type === "projectBullet") state.activeResume.data.projects[issue.path.pIdx].bullets[issue.path.bIdx] = issue.rewritten;
      else if (issue.path.type === "expBullet") state.activeResume.data.experience[issue.path.eIdx].bullets[issue.path.bIdx] = issue.rewritten;
      syncActiveIntoList();
      renderAll();
      showNotice("Applied grammar & phrasing improvement.");
    }
    return;
  }
  if (btn.dataset.loadJd) {
    const found = SAMPLE_JOB_DESCRIPTIONS.find(j => j.id === btn.dataset.loadJd);
    if (found) {
      state.jobDescription = found.text;
      persistLocal();
      renderLeftPane();
    }
    return;
  }
  if (btn.dataset.setRole) {
    state.activeResume.data.personal.role = btn.dataset.setRole;
    syncActiveIntoList();
    renderAll();
    showNotice(`Updated target role to "${btn.dataset.setRole}".`);
    return;
  }
  if (btn.dataset.practiceSubject !== undefined) {
    const idx = Number(btn.dataset.practiceSubject);
    if (typeof window.startSubjectInterview === "function") {
      window.startSubjectInterview(idx, 0, true);
    }
    return;
  }
  if (btn.dataset.copyText) {
    try {
      await navigator.clipboard.writeText(btn.dataset.copyText);
      showNotice("Copied LinkedIn headline & About section to clipboard.");
    } catch {
      showNotice("Copy failed — select and copy text manually.");
    }
    return;
  }
  if (btn.dataset.voice) {
    const voiceKey = btn.dataset.voice;
    if (voiceKey === "summary") {
      toggleVoiceDictation("summary", transcript => {
        const cur = state.activeResume.data.summary.trim();
        state.activeResume.data.summary = cur ? `${cur} ${transcript}` : transcript;
        syncActiveIntoList();
        renderLeftPane();
      });
    } else if (voiceKey.startsWith("project_")) {
      const pIdx = Number(voiceKey.slice("project_".length));
      toggleVoiceDictation(voiceKey, transcript => {
        const proj = state.activeResume.data.projects[pIdx];
        if (proj) {
          proj.bullets = [...(proj.bullets || []).filter(b => b.trim()), transcript];
          syncActiveIntoList();
          renderLeftPane();
        }
      });
    }
    return;
  }
  if (btn.dataset.loadResume) {
    const found = state.resumes.find(r => r.id === btn.dataset.loadResume);
    if (found) {
      state.activeResume = deepClone(found);
      switchTab("editor");
      showNotice(`Loaded "${found.title}".`);
    }
    return;
  }
  if (btn.dataset.deleteResume) {
    const delId = btn.dataset.deleteResume;
    state.resumes = state.resumes.filter(r => r.id !== delId);
    if (state.activeResume.id === delId) {
      state.activeResume = deepClone(state.resumes[0] || DEFAULT_SAMPLE_RESUME);
    }
    persistLocal();
    try {
      const apiBase = await getApiBaseUrl();
      await fetch(`${apiBase}/api/resumes?id=${encodeURIComponent(delId)}`, {
        method: "DELETE",
        credentials: apiBase ? "include" : "same-origin"
      });
    } catch {}
    renderAll();
    return;
  }
  if (btn.dataset.restoreVersion) {
    const ver = state.versions.find(v => v.versionId === btn.dataset.restoreVersion);
    if (ver) {
      state.activeResume.data = deepClone(ver.data);
      state.activeResume.template = ver.template || state.activeResume.template;
      syncActiveIntoList();
      renderAll();
      showNotice(`Restored snapshot "${ver.note}".`);
    }
    return;
  }

  const action = btn.dataset.action;
  if (action === "load-sample") {
    state.activeResume = deepClone(DEFAULT_SAMPLE_RESUME);
    syncActiveIntoList();
    renderAll();
    showNotice("Loaded sample Software Engineer Fresher resume.");
  } else if (action === "clear-blank") {
    state.activeResume = createBlankResume();
    syncActiveIntoList();
    renderAll();
  } else if (action === "quick-summary") {
    state.activeResume.data.summary = generateCareerSummaries()[0].text;
    syncActiveIntoList();
    renderAll();
    showNotice("Generated AI Career Summary based on your profile.");
  } else if (action === "add-edu") {
    state.activeResume.data.education.push({ id: `edu_${Date.now()}`, degree: "", institution: "", duration: "", grade: "", highlights: "" });
    renderAll();
  } else if (action === "add-project") {
    state.activeResume.data.projects.push({ id: `proj_${Date.now()}`, title: "", stack: "", link: "", bullets: [""] });
    renderAll();
  } else if (action === "add-exp") {
    state.activeResume.data.experience.push({ id: `exp_${Date.now()}`, role: "", company: "", duration: "", location: "", bullets: [""] });
    renderAll();
  } else if (action === "fix-all-grammar") {
    const issues = analyzeGrammarAndPhrasing();
    for (const issue of issues) {
      if (issue.path.type === "summary") state.activeResume.data.summary = issue.rewritten;
      else if (issue.path.type === "projectBullet") state.activeResume.data.projects[issue.path.pIdx].bullets[issue.path.bIdx] = issue.rewritten;
      else if (issue.path.type === "expBullet") state.activeResume.data.experience[issue.path.eIdx].bullets[issue.path.bIdx] = issue.rewritten;
    }
    syncActiveIntoList();
    renderAll();
    showNotice(`Improved ${issues.length} phrasing/grammar item(s).`);
  } else if (action === "generate-project") {
    const bullets = generateProjectBulletsFromNotes(state.projectDraft.title, state.projectDraft.stack, state.projectDraft.notes);
    state.activeResume.data.projects.push({
      id: `proj_${Date.now()}`,
      title: state.projectDraft.title || "New Project",
      stack: state.projectDraft.stack || "",
      link: "",
      bullets
    });
    syncActiveIntoList();
    renderAll();
    showNotice(`Added generated project "${state.projectDraft.title}" to your resume!`);
  } else if (action === "launch-voice-interview") {
    const prompts = buildResumeInterviewQuestions();
    const roleName = state.activeResume.data.personal.role.trim() || "Resume Tailored Mock";
    if (typeof window.startResumeInterview === "function") {
      window.startResumeInterview({
        tag: "RESUME INTERVIEW",
        persona: "technical",
        role: roleName,
        prompts,
        adviceTitle: "Speak directly about your resume projects.",
        advice: "Explain the goal, technical decisions, and one clear result from your own build.",
        framework: "Project · Architecture · Action · Result"
      }, true);
    }
  } else if (action === "download-pdf") {
    triggerPdfDownload();
  } else if (action === "copy-share") {
    triggerShareLink();
  } else if (action === "export-json") {
    const blob = new Blob([JSON.stringify(state.activeResume, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(state.activeResume.title || "resume").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    await recordDownloadHistory("JSON");
    showNotice("Downloaded resume JSON backup.");
  } else if (action === "duplicate-resume") {
    const dup = deepClone(state.activeResume);
    dup.id = `resume_${Date.now()}`;
    dup.title = `${state.activeResume.title} (Copy)`;
    state.activeResume = dup;
    syncActiveIntoList();
    renderAll();
    showNotice("Created duplicate copy for tailoring.");
  } else if (action === "new-resume") {
    state.activeResume = createBlankResume();
    syncActiveIntoList();
    state.wizardStep = 0;
    switchTab("editor");
    showNotice("Created new blank resume.");
  } else if (action === "save-snapshot") {
    await saveToServer(true, `Version from ${new Date().toLocaleTimeString()}`);
    renderLeftPane();
  }
});

leftPaneEl?.addEventListener("keydown", event => {
  if (event.target?.id === "rbSkillInput" && event.key === "Enter") {
    event.preventDefault();
    document.getElementById("rbAddSkillBtn")?.click();
  }
});

function switchTab(tabName) {
  state.activeTab = tabName;
  tabsContainerEl?.querySelectorAll(".studio-tab-btn").forEach(btn => {
    const active = btn.dataset.studioTab === tabName;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });
  renderTemplateControls();
  renderLeftPane();
}

tabsContainerEl?.addEventListener("click", event => {
  const btn = event.target.closest("[data-studio-tab]");
  if (!btn) return;
  switchTab(btn.dataset.studioTab);
});

templateSwitcherEl?.addEventListener("click", event => {
  const btn = event.target.closest("[data-select-template]");
  if (!btn) return;
  state.activeResume.template = btn.dataset.selectTemplate;
  syncActiveIntoList();
  renderTemplateControls();
  renderPreview();
});

accentSwitcherEl?.addEventListener("click", event => {
  const btn = event.target.closest("[data-select-accent]");
  if (!btn) return;
  state.activeResume.accent = btn.dataset.selectAccent;
  syncActiveIntoList();
  renderTemplateControls();
  renderPreview();
});

densityBtn?.addEventListener("click", () => {
  state.activeResume.fontScale = state.activeResume.fontScale === "compact" ? "standard" : "compact";
  syncActiveIntoList();
  renderTemplateControls();
  renderPreview();
});

docTitleInput?.addEventListener("input", () => {
  state.activeResume.title = docTitleInput.value;
  syncActiveIntoList();
});

async function triggerPdfDownload() {
  await recordDownloadHistory("PDF");
  if (state.activeTab === "resumes") renderLeftPane();
  showNotice("Opening clean print dialog — choose 'Save as PDF' for a crisp ATS-ready PDF!");
  setTimeout(() => window.print(), 120);
}

async function triggerShareLink() {
  const encoded = encodeSharePayload({
    title: state.activeResume.title,
    template: state.activeResume.template,
    accent: state.activeResume.accent,
    fontScale: state.activeResume.fontScale,
    data: state.activeResume.data
  });
  const shareUrl = `${window.location.origin}${window.location.pathname}#resume=${encoded}`;
  try {
    await navigator.clipboard.writeText(shareUrl);
    showNotice("Shareable resume link copied to clipboard!");
  } catch {
    window.location.hash = `resume=${encoded}`;
    showNotice("Share link placed in address bar — copy the URL directly.");
  }
}

saveBtn?.addEventListener("click", () => saveToServer(false));
saveVersionBtn?.addEventListener("click", async () => {
  await saveToServer(true, `Snapshot (${state.activeResume.template})`);
  if (state.activeTab === "resumes") renderLeftPane();
});
shareBtn?.addEventListener("click", triggerShareLink);
downloadPdfBtn?.addEventListener("click", triggerPdfDownload);

window.openResumeStudioTab = tabName => {
  switchTab(tabName);
  document.getElementById("resume-builder")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

window.addEventListener("careerlaunch:add-skill", event => {
  const skill = event?.detail?.skill;
  if (!skill) return;
  addSkillCleanly(skill);
  renderAll();
});

window.addEventListener("careerlaunch:unlocked", () => {
  syncFromServer();
});

hydrateLocal();
checkSharedUrlHash();
renderAll();
syncFromServer();
