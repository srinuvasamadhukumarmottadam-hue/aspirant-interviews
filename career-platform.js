import {
  getPlatformSnapshot,
  syncPlatformFromServer,
  saveStudentProfile,
  runAtsCheckAndSave,
  toggleSavedJob,
  trackJobApplication,
  createJobAlert,
  submitMockInterviewAnswer,
  recordQuizScore,
  addSkillToProfileAndResume,
  extractTextFromResumeFile,
  readStoredResumesLocal,
  resumeObjectToPlainText
} from "./career-store.js";

const hubTabsEl = document.getElementById("careerHubTabs");
const hubBodyEl = document.getElementById("careerHubBody");
const hubNoticeEl = document.getElementById("careerHubNotice");
const hubReadinessBadgeEl = document.getElementById("careerHubReadinessValue");

const JOB_CATEGORIES = ["All", "Software", "Programming", "Data", "Design", "Testing", "Internships"];

const INTERVIEW_QUESTION_BANK = {
  "Frontend Developer": [
    { question: "Explain the difference between JavaScript and TypeScript, and when you would use TypeScript in a React project.", concepts: ["types", "compile", "interface", "errors", "react"] },
    { question: "How do you optimize frontend page rendering speed and responsiveness on mobile screens?", concepts: ["layout", "images", "css", "async", "cache"] },
    { question: "How do you structure form validation and error feedback cleanly before sending data to an API?", concepts: ["validation", "error", "input", "api", "accessibility"] }
  ],
  "Software Engineer (Fresher)": [
    { question: "Walk through what happens when a client submits a login request to a REST API until a session is stored.", concepts: ["http", "validation", "password", "cookie", "database"] },
    { question: "Explain OOP encapsulation and give an example of how clean modular code helped in your project.", concepts: ["encapsulation", "class", "modular", "project", "maintain"] },
    { question: "How do you diagnose and fix an API endpoint that starts returning 400 or 500 errors?", concepts: ["logs", "payload", "status", "test", "debug"] }
  ],
  "Backend Developer": [
    { question: "Why are SQL database indexes helpful for queries, and when should you avoid adding too many indexes?", concepts: ["index", "query", "read", "write", "performance"] },
    { question: "How would you protect an API endpoint from path traversal or oversized JSON payloads?", concepts: ["validate", "path", "limit", "413", "sanitize"] }
  ],
  "Python & Data Analyst": [
    { question: "How do you clean missing values and duplicate rows before analyzing a dataset in Python or SQL?", concepts: ["null", "duplicate", "clean", "sql", "pandas"] },
    { question: "Explain the difference between INNER JOIN and LEFT JOIN in SQL with an example.", concepts: ["inner", "left", "rows", "null", "table"] }
  ]
};

const uiState = {
  activeView: "overview",
  jobFilters: {
    q: "",
    category: "All",
    experience: "All",
    workMode: "All",
    location: "",
    minLpa: 0,
    savedOnly: false
  },
  atsInputText: "",
  atsJdText: "",
  atsSourceName: "Active Resume Draft",
  atsParseWarning: "",
  interviewRole: "Software Engineer (Fresher)",
  interviewDifficulty: "Fresher",
  interviewQIndex: 0,
  customFollowUp: "",
  interviewAnswerText: "",
  latestFeedback: null,
  voiceListening: false,
  recognition: null
};

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showHubNotice(msg, timeoutMs = 4200) {
  if (!hubNoticeEl) return;
  if (!msg) {
    hubNoticeEl.hidden = true;
    hubNoticeEl.textContent = "";
    return;
  }
  hubNoticeEl.textContent = msg;
  hubNoticeEl.hidden = false;
  if (timeoutMs > 0) {
    clearTimeout(showHubNotice._t);
    showHubNotice._t = setTimeout(() => {
      if (hubNoticeEl) hubNoticeEl.hidden = true;
    }, timeoutMs);
  }
}

function getFilteredJobs(snap) {
  const f = uiState.jobFilters;
  return snap.matches.filter(job => {
    if (f.savedOnly && !snap.savedJobs.includes(job.id)) return false;
    if (f.category !== "All" && job.category !== f.category) return false;
    if (f.experience !== "All" && job.experienceLevel !== f.experience) return false;
    if (f.workMode !== "All" && !job.workMode.toLowerCase().includes(f.workMode.toLowerCase())) return false;
    if (f.location.trim() && !job.location.toLowerCase().includes(f.location.trim().toLowerCase())) return false;
    if (Number(f.minLpa) > 0 && job.salaryMaxLpa < Number(f.minLpa)) return false;
    if (f.q.trim()) {
      const hay = `${job.title} ${job.company} ${job.category} ${job.location} ${job.requiredSkills.join(" ")}`.toLowerCase();
      if (!hay.includes(f.q.trim().toLowerCase())) return false;
    }
    return true;
  });
}

function getCurrentMockQuestions(snap) {
  const custom = INTERVIEW_QUESTION_BANK[uiState.interviewRole] || INTERVIEW_QUESTION_BANK["Software Engineer (Fresher)"];
  const { activeResume } = readStoredResumesLocal();
  const topProj = activeResume?.data?.projects?.[0];
  const resumePrompt = topProj?.title
    ? [{
        question: `On your resume, you built "${topProj.title}" (${topProj.stack || snap.profile.skills.slice(0, 3).join(", ")}). What architecture challenge did you solve there?`,
        concepts: [topProj.title.split(" ")[0] || "project", "architecture", "result"]
      }]
    : [];
  const baseList = [...custom, ...resumePrompt];
  if (uiState.customFollowUp) {
    return [{ question: uiState.customFollowUp, concepts: ["example", "edge", "test", "result"] }, ...baseList];
  }
  return baseList;
}

/* ==========================================================================
   View Renderers (6 Connected Modules + Overview Dashboard + Profile)
   ========================================================================== */
function renderOverview(snap) {
  const { resumes } = readStoredResumesLocal();
  const r = snap.readiness;
  const eligibleCount = snap.matches.filter(m => m.eligible && m.skillMatchPercent >= 50).length;
  const atsLatest = snap.atsReports[0];
  const quizPct = snap.quizResult?.total ? Math.round((snap.quizResult.score / snap.quizResult.total) * 100) : null;

  return `
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
      <div>
        <span class="section-label">CAREER INTELLIGENCE OVERVIEW</span>
        <h4 class="m-0 mt-1" style="font-size:1.3rem;">Welcome back, ${escapeHtml(snap.profile.fullName || "Student")}!</h4>
        <small class="studio-helper m-0">${escapeHtml(snap.profile.degree)} · ${escapeHtml(snap.profile.stream)} · Goal: ${escapeHtml(snap.profile.careerGoal)}</small>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <button type="button" class="studio-btn studio-btn-sm" data-hub-view="profile"><i class="bi bi-person-gear" aria-hidden="true"></i>Edit Student Profile</button>
        <button type="button" class="studio-btn studio-btn-primary studio-btn-sm" data-jump-href="#resume-builder"><i class="bi bi-file-earmark-plus" aria-hidden="true"></i>Resume Studio</button>
      </div>
    </div>

    <div class="hub-kpi-grid">
      <div class="hub-kpi-card">
        <small>Saved Resumes</small>
        <strong>${String(Math.max(1, resumes.length)).padStart(2, "0")}</strong>
        <span>Active: ${escapeHtml((resumes[0]?.template || "fresher").toUpperCase())}</span>
      </div>
      <div class="hub-kpi-card">
        <small>Eligible Matched Jobs</small>
        <strong>${String(eligibleCount).padStart(2, "0")}</strong>
        <span>Top match: ${snap.matches[0]?.skillMatchPercent ?? 0}% skills</span>
      </div>
      <div class="hub-kpi-card">
        <small>Mock Interviews</small>
        <strong>${String(snap.interviewHistory.length).padStart(2, "0")}</strong>
        <span>${snap.interviewHistory[0] ? `Last score: ${snap.interviewHistory[0].overallScore}%` : "Not assessed yet"}</span>
      </div>
      <div class="hub-kpi-card">
        <small>Career Readiness</small>
        <strong>${r.overallScore !== null ? `${r.overallScore}%` : "—"}</strong>
        <span>${r.assessedCount}/${r.totalCategories} modules assessed</span>
      </div>
    </div>

    <div class="hub-panel-card">
      <h4 class="mb-2">Connected 6-Module Career Journey</h4>
      <p class="studio-helper mb-3">Every edit to your skills, resume, ATS check, or interview practice updates all modules automatically.</p>
      <div class="hub-pipeline-strip">
        <button type="button" class="hub-pipeline-node" data-jump-href="#resume-builder">
          <small>MODULE 01</small>
          <strong>Resume Studio</strong>
          <span>${Math.max(1, resumes.length)} draft(s) ready</span>
        </button>
        <button type="button" class="hub-pipeline-node" data-hub-view="ats-checker">
          <small>MODULE 02</small>
          <strong>ATS Checker</strong>
          <span>${atsLatest ? `${atsLatest.overallScore}/100 est.` : "Run check"}</span>
        </button>
        <button type="button" class="hub-pipeline-node" data-hub-view="jobs">
          <small>MODULE 03</small>
          <strong>Job Explorer</strong>
          <span>${snap.jobs.length} demo roles</span>
        </button>
        <button type="button" class="hub-pipeline-node" data-hub-view="job-match">
          <small>MODULE 04</small>
          <strong>Smart Match</strong>
          <span>${snap.matches[0] ? `${snap.matches[0].skillMatchPercent}% top match` : "Check fit"}</span>
        </button>
        <button type="button" class="hub-pipeline-node" data-hub-view="interviews">
          <small>MODULE 05</small>
          <strong>Mock Interview</strong>
          <span>${snap.interviewHistory.length} evaluated</span>
        </button>
        <button type="button" class="hub-pipeline-node" data-hub-view="readiness">
          <small>MODULE 06</small>
          <strong>Readiness Score</strong>
          <span>${r.overallScore !== null ? `${r.overallScore}% readiness` : "View breakdown"}</span>
        </button>
      </div>
    </div>

    <div class="hub-two-col">
      <div class="hub-panel-card">
        <h4>Career Intelligence · Recommended Next Actions</h4>
        <p class="studio-helper">Generated live from your assessed readiness gaps across all modules.</p>
        ${r.recommendations.map(rec => `
          <div class="studio-list-row">
            <div>
              <strong><span class="hub-pill me-1">${escapeHtml(rec.priority)}</span> ${escapeHtml(rec.title)}</strong>
              <small>${escapeHtml(rec.reason)}</small>
            </div>
            ${rec.actionHref
              ? `<a href="${escapeHtml(rec.actionHref)}" class="studio-btn studio-btn-sm studio-btn-primary">${escapeHtml(rec.actionLabel)}</a>`
              : `<button type="button" class="studio-btn studio-btn-sm studio-btn-primary" data-hub-view="${escapeHtml(rec.actionView || "overview")}">${escapeHtml(rec.actionLabel)}</button>`}
          </div>
        `).join("")}
      </div>

      <div class="hub-panel-card">
        <h4>Data-Sharing Status</h4>
        <div class="studio-list-row"><div><strong>Profile Skills Sync</strong><small>${snap.profile.skills.slice(0, 6).join(", ")}</small></div><span class="hub-pill is-eligible">Live</span></div>
        <div class="studio-list-row"><div><strong>Saved Jobs &amp; Tracking</strong><small>${snap.savedJobs.length} saved · ${snap.applications.length} tracked</small></div><button type="button" class="studio-btn studio-btn-sm" data-hub-view="jobs">Open</button></div>
        <div class="studio-list-row"><div><strong>Quick Knowledge Quiz</strong><small>${quizPct !== null ? `Scored ${snap.quizResult.score}/${snap.quizResult.total} (${quizPct}%)` : "Not assessed yet"}</small></div><a href="#practice" class="studio-btn studio-btn-sm">Quiz</a></div>
        <p class="hub-disclaimer-note mb-0 mt-2"><i class="bi bi-info-circle" aria-hidden="true"></i>ATS compatibility, job match percentages, and readiness scores are guidance estimates — not employer guarantees.</p>
      </div>
    </div>
  `;
}

function renderAtsChecker(snap) {
  const report = snap.atsReports[0] || null;
  if (!uiState.atsInputText) {
    const { activeResume } = readStoredResumesLocal();
    if (activeResume) uiState.atsInputText = resumeObjectToPlainText(activeResume);
  }

  return `
    <div class="hub-two-col">
      <div class="hub-panel-card">
        <h4>Module 2 · ATS Resume Checker &amp; File Upload</h4>
        <p class="studio-helper">Upload a resume (.pdf, .docx, .txt, .md) or load directly from Resume Studio to analyze headings, keywords, and formatting.</p>

        <div class="hub-dropzone mb-3">
          <i class="bi bi-file-earmark-arrow-up fs-4" style="color:var(--violet-text);" aria-hidden="true"></i>
          <p>Choose a <strong>PDF</strong>, <strong>DOCX</strong>, or <strong>TXT</strong> resume file, or pull directly from Resume Studio.</p>
          <div class="d-flex flex-wrap justify-content-center gap-2">
            <label class="studio-btn studio-btn-sm studio-btn-primary mb-0" style="cursor:pointer;">
              <i class="bi bi-upload" aria-hidden="true"></i>Upload Resume File
              <input type="file" id="hubAtsFileInput" accept=".pdf,.docx,.txt,.md,.json" hidden>
            </label>
            <button type="button" class="studio-btn studio-btn-sm" data-hub-action="load-active-resume-text">Use Active Studio Resume</button>
          </div>
          ${uiState.atsParseWarning ? `<small class="d-block mt-2" style="color:#ffd69e;">${escapeHtml(uiState.atsParseWarning)}</small>` : ""}
        </div>

        <div class="studio-field mb-2">
          <label for="hubAtsExtractedText">Extracted Resume Text (${escapeHtml(uiState.atsSourceName)})</label>
          <textarea id="hubAtsExtractedText" class="studio-textarea" rows="7" placeholder="Uploaded resume text appears here — or paste resume text directly...">${escapeHtml(uiState.atsInputText)}</textarea>
        </div>

        <div class="studio-field mb-3">
          <label for="hubAtsJdText">Target Job Description (Optional)</label>
          <textarea id="hubAtsJdText" class="studio-textarea" rows="3" placeholder="Paste target job description keywords for role-specific ATS matching...">${escapeHtml(uiState.atsJdText)}</textarea>
        </div>

        <div class="d-flex flex-wrap gap-2">
          <button type="button" class="studio-btn studio-btn-primary" data-hub-action="run-ats-analyze"><i class="bi bi-shield-check" aria-hidden="true"></i>Analyze ATS Compatibility</button>
          <button type="button" class="studio-btn" data-jump-href="#resume-builder">Edit in Resume Studio</button>
        </div>
      </div>

      <div class="hub-panel-card">
        ${report ? `
          <div class="ats-meter-wrap mb-3">
            <div class="ats-score-box">
              <strong>${report.overallScore}</strong>
              <span>/ 100 Est.</span>
            </div>
            <div>
              <h4 class="mb-1">ATS Compatibility Estimate</h4>
              <small class="studio-helper m-0">Source: ${escapeHtml(report.sourceName)} (${report.wordCount} words)</small>
            </div>
          </div>

          <p class="hub-disclaimer-note mb-3"><i class="bi bi-info-circle" aria-hidden="true"></i>${escapeHtml(report.notice)}</p>

          <div class="ats-breakdown-list mb-3">
            <div class="ats-breakdown-item"><div class="ats-breakdown-item-head"><span>Relevant Keywords</span><span>${report.metrics.relevantKeywords}%</span></div><div class="ats-bar-track"><div class="ats-bar-fill" style="width:${report.metrics.relevantKeywords}%"></div></div></div>
            <div class="ats-breakdown-item"><div class="ats-breakdown-item-head"><span>Skills Coverage</span><span>${report.metrics.skillsCoverage}%</span></div><div class="ats-bar-track"><div class="ats-bar-fill" style="width:${report.metrics.skillsCoverage}%"></div></div></div>
            <div class="ats-breakdown-item"><div class="ats-breakdown-item-head"><span>Formatting &amp; Structure</span><span>${report.metrics.formatting}%</span></div><div class="ats-bar-track"><div class="ats-bar-fill" style="width:${report.metrics.formatting}%"></div></div></div>
            <div class="ats-breakdown-item"><div class="ats-breakdown-item-head"><span>Job Description Match</span><span>${report.metrics.jobDescriptionMatch}%</span></div><div class="ats-bar-track"><div class="ats-bar-fill" style="width:${report.metrics.jobDescriptionMatch}%"></div></div></div>
          </div>

          <h4 class="mb-2">Structure Check</h4>
          <div class="skill-chip-cloud mb-3">
            ${report.sections.map(s => `<span class="hub-pill ${s.found ? "is-eligible" : "is-warning"}">${s.found ? "✓" : "!"} ${escapeHtml(s.name)}</span>`).join("")}
          </div>

          ${report.missingKeywords.length ? `
            <h4 class="mb-1">Missing Keywords</h4>
            <p class="studio-helper mb-2">Click only skills you have genuinely learned to sync with Profile &amp; Resume:</p>
            <div class="skill-chip-cloud mb-3">
              ${report.missingKeywords.map(kw => `<button type="button" class="suggestion-chip-btn" data-hub-add-skill="${escapeHtml(kw)}">+ ${escapeHtml(kw)}</button>`).join("")}
            </div>
          ` : ""}

          ${report.suggestions.length ? `
            <h4 class="mb-1">Improvement Suggestions</h4>
            <ul class="paper-bullets" style="color:var(--muted);font-size:.8rem;">${report.suggestions.map(s => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
          ` : ""}
        ` : `
          <h4>ATS Compatibility Analysis</h4>
          <p class="studio-helper">Click <strong>Analyze ATS Compatibility</strong> on the left to inspect structure, formatting, missing keywords, and improvement actions.</p>
        `}
      </div>
    </div>
  `;
}

function renderJobExplorer(snap) {
  const f = uiState.jobFilters;
  const jobs = getFilteredJobs(snap);

  return `
    <div class="hub-disclaimer-note">
      <i class="bi bi-info-circle" aria-hidden="true"></i>
      <strong>Demo Catalog Notice:</strong> Listings below are curated example vacancies for skill matching &amp; interview prep demonstration. Check source and official application links before applying.
    </div>

    <div class="hub-panel-card">
      <div class="hub-job-filters">
        <input id="hubJobSearch" class="studio-input" value="${escapeHtml(f.q)}" placeholder="Search role, company, skill...">
        <select id="hubJobCategory" class="studio-select" aria-label="Filter by category">
          ${JOB_CATEGORIES.map(c => `<option value="${c}" ${f.category === c ? "selected" : ""}>Category: ${c}</option>`).join("")}
        </select>
        <select id="hubJobExperience" class="studio-select" aria-label="Filter by experience">
          ${["All", "Fresher", "Internship", "0–1 Years"].map(e => `<option value="${e}" ${f.experience === e ? "selected" : ""}>Exp: ${e}</option>`).join("")}
        </select>
        <select id="hubJobWorkMode" class="studio-select" aria-label="Filter by work mode">
          ${["All", "Remote", "Hybrid", "On-site"].map(w => `<option value="${w}" ${f.workMode === w ? "selected" : ""}>Mode: ${w}</option>`).join("")}
        </select>
        <input id="hubJobLocation" class="studio-input" value="${escapeHtml(f.location)}" placeholder="Location (Hyderabad, Remote...)">
      </div>

      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div class="d-flex flex-wrap align-items-center gap-2">
          <label class="studio-helper m-0 d-inline-flex align-items-center gap-2">
            Min LPA:
            <select id="hubJobMinLpa" class="studio-select py-1" style="width:auto;">
              ${[0, 3, 4, 5, 6].map(v => `<option value="${v}" ${Number(f.minLpa) === v ? "selected" : ""}>${v === 0 ? "Any" : `₹${v}+ LPA`}</option>`).join("")}
            </select>
          </label>
          <button type="button" class="studio-btn studio-btn-sm ${f.savedOnly ? "studio-btn-primary" : ""}" data-hub-action="toggle-saved-only">
            <i class="bi bi-bookmark" aria-hidden="true"></i>Saved (${snap.savedJobs.length})
          </button>
        </div>
        <button type="button" class="studio-btn studio-btn-sm" data-hub-action="save-job-alert">
          <i class="bi bi-bell" aria-hidden="true"></i>Save Job Alert (${snap.jobAlerts.length})
        </button>
      </div>
    </div>

    <div class="hub-job-grid">
      ${jobs.length ? jobs.map(job => {
        const isSaved = snap.savedJobs.includes(job.id);
        const applied = snap.applications.some(a => a.jobId === job.id);
        return `
          <article class="hub-job-card">
            <div class="hub-job-card-head">
              <div>
                <h5>${escapeHtml(job.title)}</h5>
                <small>${escapeHtml(job.company)} · ${escapeHtml(job.category)}</small>
              </div>
              <span class="hub-pill ${job.eligible ? "is-eligible" : "is-warning"}">${job.skillMatchPercent}% Match</span>
            </div>
            <div class="hub-job-meta">
              <span><i class="bi bi-geo-alt me-1" aria-hidden="true"></i>${escapeHtml(job.location)}</span>
              <span><i class="bi bi-laptop me-1" aria-hidden="true"></i>${escapeHtml(job.workMode)}</span>
              <span><i class="bi bi-cash-stack me-1" aria-hidden="true"></i>${escapeHtml(job.salaryLabel)}</span>
              <span><i class="bi bi-calendar-event me-1" aria-hidden="true"></i>Deadline: ${escapeHtml(job.deadline)}</span>
            </div>
            <p class="studio-helper m-0">${escapeHtml(job.description)}</p>
            <div class="skill-chip-cloud m-0">
              ${job.requiredSkills.map(sk => `<span class="skill-chip">${escapeHtml(sk)}</span>`).join("")}
            </div>
            <small style="color:var(--muted);font-size:.69rem;">${escapeHtml(job.source)} · Updated ${escapeHtml(job.lastUpdated)}</small>
            <div class="hub-job-footer">
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="studio-btn studio-btn-sm ${isSaved ? "studio-btn-primary" : ""}" data-hub-save-job="${escapeHtml(job.id)}">
                  <i class="bi ${isSaved ? "bi-bookmark-fill" : "bi-bookmark"}" aria-hidden="true"></i>${isSaved ? "Saved" : "Save"}
                </button>
                <button type="button" class="studio-btn studio-btn-sm" data-hub-practice-job="${escapeHtml(job.id)}">
                  <i class="bi bi-mic" aria-hidden="true"></i>Mock Interview
                </button>
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="studio-btn studio-btn-sm" data-hub-apply-job="${escapeHtml(job.id)}">
                  ${applied ? "✓ Tracked" : "Track Apply"}
                </button>
                <a href="${escapeHtml(job.applyUrl)}" target="_blank" rel="noopener noreferrer" class="studio-btn studio-btn-sm">Official Site <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i></a>
              </div>
            </div>
          </article>
        `;
      }).join("") : `<div class="hub-panel-card"><p class="studio-helper m-0">No jobs match those filters. Clear location or category filter to view all demo roles.</p></div>`}
    </div>

    ${(snap.applications.length || snap.jobAlerts.length) ? `
      <div class="hub-two-col">
        <div class="hub-panel-card">
          <h4>Application Reminders (${snap.applications.length})</h4>
          ${snap.applications.length ? snap.applications.slice(0, 6).map(app => `
            <div class="studio-list-row">
              <div><strong>${escapeHtml(app.title)} · ${escapeHtml(app.company)}</strong><small>${escapeHtml(app.status)} · Deadline reminder: ${escapeHtml(app.deadline || "TBD")}</small></div>
            </div>
          `).join("") : `<p class="studio-helper m-0">Click "Track Apply" on any listing above to save deadline reminders.</p>`}
        </div>
        <div class="hub-panel-card">
          <h4>Active Job Alerts (${snap.jobAlerts.length})</h4>
          ${snap.jobAlerts.length ? snap.jobAlerts.slice(0, 6).map(al => `
            <div class="studio-list-row"><div><strong>${escapeHtml(al.query)}</strong><small>Location: ${escapeHtml(al.location)}</small></div></div>
          `).join("") : `<p class="studio-helper m-0">Click "Save Job Alert" above to create custom alerts for your filters.</p>`}
        </div>
      </div>
    ` : ""}
  `;
}

function renderJobMatching(snap) {
  const subjects = Array.isArray(window.careerLaunchSubjects) ? window.careerLaunchSubjects : [];
  return `
    <div class="hub-panel-card">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <h4>Module 4 · Smart Job Matching &amp; Eligibility</h4>
          <p class="studio-helper m-0">Matched against Profile (${escapeHtml(snap.profile.degree)} · ${escapeHtml(snap.profile.cgpa)} CGPA · Batch ${escapeHtml(snap.profile.graduationYear)}) + Active Resume Skills.</p>
        </div>
        <button type="button" class="studio-btn studio-btn-sm" data-hub-view="profile">Update Profile</button>
      </div>
      <p class="hub-disclaimer-note mt-3 mb-0"><i class="bi bi-shield-exclamation" aria-hidden="true"></i>Mandatory eligibility (degree, batch year, CGPA) is verified separately from skill match %, so high skill overlap never hides unmet criteria.</p>
    </div>

    <div class="hub-job-grid">
      ${snap.matches.map(job => `
        <article class="hub-job-card">
          <div class="hub-job-card-head">
            <div>
              <h5>${escapeHtml(job.title)}</h5>
              <small>${escapeHtml(job.company)} · ${escapeHtml(job.location)}</small>
            </div>
            <span class="hub-pill">${job.skillMatchPercent}% Skills Match</span>
          </div>

          <div class="d-flex flex-wrap gap-2">
            <span class="hub-pill ${job.eligible ? "is-eligible" : "is-warning"}">
              ${job.eligible ? "✓ Meets Eligibility Criteria" : "! Check Eligibility Requirements"}
            </span>
            <span class="hub-pill">${escapeHtml(job.eligibility.note)}</span>
          </div>

          ${!job.eligible && job.eligibilityIssues.length ? `
            <div style="color:#ffd69e;font-size:.76rem;">
              ${job.eligibilityIssues.map(msg => `<div>• ${escapeHtml(msg)}</div>`).join("")}
            </div>
          ` : ""}

          <div>
            <small class="studio-helper d-block mb-1">Matched skills (${job.matchedSkills.length}):</small>
            <div class="skill-chip-cloud m-0">
              ${job.matchedSkills.length ? job.matchedSkills.map(s => `<span class="skill-chip">${escapeHtml(s)}</span>`).join("") : `<span class="studio-helper">None yet</span>`}
            </div>
          </div>

          ${job.missingSkills.length ? `
            <div>
              <small class="studio-helper d-block mb-1">Missing skills — add if known, or study in CareerLaunch:</small>
              <div class="skill-chip-cloud m-0">
                ${job.missingSkills.map(ms => {
                  const subIdx = subjects.findIndex(sb => sb.name.toLowerCase().includes(ms.toLowerCase()) || ms.toLowerCase().includes(sb.name.toLowerCase()));
                  return subIdx !== -1
                    ? `<button type="button" class="suggestion-chip-btn" data-hub-study-subject="${subIdx}"><i class="bi bi-book" aria-hidden="true"></i>Study ${escapeHtml(ms)}</button>`
                    : `<button type="button" class="suggestion-chip-btn" data-hub-add-skill="${escapeHtml(ms)}">+ ${escapeHtml(ms)}</button>`;
                }).join("")}
              </div>
            </div>
          ` : ""}

          <div class="hub-job-footer">
            <button type="button" class="studio-btn studio-btn-sm studio-btn-primary" data-hub-practice-job="${escapeHtml(job.id)}">
              <i class="bi bi-mic" aria-hidden="true"></i>Practice Interview for Role
            </button>
            <button type="button" class="studio-btn studio-btn-sm" data-jump-href="#resume-builder">Tailor Resume</button>
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

function renderInterviewsModule(snap) {
  const questions = getCurrentMockQuestions(snap);
  const qIndex = Math.max(0, Math.min(questions.length - 1, uiState.interviewQIndex));
  const currentQ = questions[qIndex];
  const fb = uiState.latestFeedback;

  return `
    <div class="hub-two-col">
      <div class="hub-panel-card">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
          <div>
            <h4 class="m-0">Module 5 · Mock Interview &amp; Answer Evaluator</h4>
            <small class="studio-helper m-0">Practice text or voice answers and get explainable rubric feedback.</small>
          </div>
          <button type="button" class="studio-btn studio-btn-sm studio-btn-primary" data-hub-action="open-3d-voice-room">
            <i class="bi bi-volume-up" aria-hidden="true"></i>Open 3D Voice Room
          </button>
        </div>

        <div class="studio-field-grid mb-3">
          <div class="studio-field">
            <label for="hubIvRoleSelect">Role Focus</label>
            <select id="hubIvRoleSelect" class="studio-select">
              ${Object.keys(INTERVIEW_QUESTION_BANK).map(r => `<option value="${escapeHtml(r)}" ${uiState.interviewRole === r ? "selected" : ""}>${escapeHtml(r)}</option>`).join("")}
            </select>
          </div>
          <div class="studio-field">
            <label for="hubIvDiffSelect">Difficulty</label>
            <select id="hubIvDiffSelect" class="studio-select">
              ${["Fresher", "Intermediate", "Challenge"].map(d => `<option value="${d}" ${uiState.interviewDifficulty === d ? "selected" : ""}>${d}</option>`).join("")}
            </select>
          </div>
        </div>

        <div class="studio-status-banner mb-3">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <strong>Question ${qIndex + 1} of ${questions.length}</strong>
            <div class="d-flex gap-2">
              <button type="button" class="studio-btn studio-btn-sm" data-hub-action="prev-iv-q">Prev</button>
              <button type="button" class="studio-btn studio-btn-sm" data-hub-action="next-iv-q">Next</button>
            </div>
          </div>
          <p class="m-0" style="font-weight:600;">${escapeHtml(currentQ.question)}</p>
        </div>

        <div class="studio-field mb-3">
          <label for="hubIvAnswerBox">
            <span>Your Practice Answer</span>
            <button type="button" class="voice-mic-btn ${uiState.voiceListening ? "is-recording" : ""}" data-hub-action="voice-iv-answer">
              <i class="bi ${uiState.voiceListening ? "bi-mic-fill" : "bi-mic"}" aria-hidden="true"></i>${uiState.voiceListening ? "Listening..." : "Speak Answer"}
            </button>
          </label>
          <textarea id="hubIvAnswerBox" class="studio-textarea" rows="5" placeholder="Write or dictate your explanation covering technical concepts, one project example, and the outcome...">${escapeHtml(uiState.interviewAnswerText)}</textarea>
        </div>

        <button type="button" class="studio-btn studio-btn-primary" data-hub-action="submit-iv-answer">
          <i class="bi bi-check2-circle" aria-hidden="true"></i>Evaluate Answer &amp; Update Readiness
        </button>
        <p class="hub-disclaimer-note mt-3 mb-0"><i class="bi bi-info-circle" aria-hidden="true"></i>Rule-based feedback scores your submitted explanation text (technical concepts, structure, completeness, clarity) — never facial emotion or personality.</p>
      </div>

      <div class="hub-panel-card">
        ${fb ? `
          <div class="ats-meter-wrap mb-3">
            <div class="ats-score-box">
              <strong>${fb.overallScore}</strong>
              <span>/ 100 Score</span>
            </div>
            <div>
              <h4 class="mb-1">Explainable Answer Feedback</h4>
              <small class="studio-helper m-0">${escapeHtml(fb.role)} · ${escapeHtml(fb.difficulty)} · ${fb.wordCount} words</small>
            </div>
          </div>
          <div class="hub-rubric-grid mb-3">
            <div class="ats-breakdown-item"><div class="ats-breakdown-item-head"><span>Technical Accuracy</span><span>${fb.rubric.technicalAccuracy}%</span></div><div class="ats-bar-track"><div class="ats-bar-fill" style="width:${fb.rubric.technicalAccuracy}%"></div></div></div>
            <div class="ats-breakdown-item"><div class="ats-breakdown-item-head"><span>Clarity</span><span>${fb.rubric.clarity}%</span></div><div class="ats-bar-track"><div class="ats-bar-fill" style="width:${fb.rubric.clarity}%"></div></div></div>
            <div class="ats-breakdown-item"><div class="ats-breakdown-item-head"><span>Completeness</span><span>${fb.rubric.completeness}%</span></div><div class="ats-bar-track"><div class="ats-bar-fill" style="width:${fb.rubric.completeness}%"></div></div></div>
            <div class="ats-breakdown-item"><div class="ats-breakdown-item-head"><span>Communication</span><span>${fb.rubric.communicationQuality}%</span></div><div class="ats-bar-track"><div class="ats-bar-fill" style="width:${fb.rubric.communicationQuality}%"></div></div></div>
          </div>
          <h4 class="mb-1">Improvement Tips</h4>
          <ul class="paper-bullets mb-3" style="color:var(--muted);font-size:.8rem;">${fb.tips.map(t => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
          <div class="studio-list-row">
            <div><strong>Suggested Follow-up Question</strong><small>${escapeHtml(fb.followUp)}</small></div>
            <button type="button" class="studio-btn studio-btn-sm" data-hub-use-followup="${escapeHtml(fb.followUp)}">Answer Next</button>
          </div>
        ` : `
          <h4>Interview History (${snap.interviewHistory.length})</h4>
          <p class="studio-helper">Submit a practice answer on the left to see a 4-part explainable rubric breakdown and follow-up question.</p>
        `}

        ${snap.interviewHistory.length ? `
          <h4 class="mt-3 mb-2">Recent Evaluated Answers</h4>
          ${snap.interviewHistory.slice(0, 4).map(h => `
            <div class="studio-list-row">
              <div><strong>${escapeHtml(h.role)} · ${h.overallScore}%</strong><small>${escapeHtml(h.question)}</small></div>
            </div>
          `).join("")}
        ` : ""}
      </div>
    </div>
  `;
}

function renderReadinessModule(snap) {
  const r = snap.readiness;
  return `
    <div class="hub-two-col">
      <div class="hub-panel-card">
        <div class="ats-meter-wrap mb-3">
          <div class="ats-score-box">
            <strong>${r.overallScore !== null ? `${r.overallScore}%` : "N/A"}</strong>
            <span>Readiness</span>
          </div>
          <div>
            <h4 class="mb-1">Module 6 · Career Readiness Score</h4>
            <p class="studio-helper m-0">Assessed ${r.assessedCount} of ${r.totalCategories} weighted categories · Next target milestone: <strong>${r.nextTarget}%</strong>.</p>
          </div>
        </div>
        <p class="hub-disclaimer-note mb-3"><i class="bi bi-info-circle" aria-hidden="true"></i>${escapeHtml(r.note)} This readiness score guides preparation and does not predict hiring outcomes.</p>

        <div class="hub-rubric-grid">
          ${r.categories.map(cat => `
            <div class="readiness-cat-card">
              <div class="readiness-cat-card-head">
                <strong>${escapeHtml(cat.label)} (${cat.weight}%)</strong>
                <span>${cat.score !== null ? `${cat.score}%` : "Not assessed yet"}</span>
              </div>
              <div class="ats-bar-track mb-2"><div class="ats-bar-fill" style="width:${cat.score ?? 0}%"></div></div>
              ${cat.score === null
                ? (cat.actionHref
                    ? `<a href="${escapeHtml(cat.actionHref)}" class="studio-btn studio-btn-sm">${escapeHtml(cat.actionLabel)}</a>`
                    : `<button type="button" class="studio-btn studio-btn-sm" data-hub-view="${escapeHtml(cat.actionView || "overview")}">${escapeHtml(cat.actionLabel)}</button>`)
                : `<small class="studio-helper m-0">Included in active score calculation</small>`}
            </div>
          `).join("")}
        </div>
      </div>

      <div class="hub-panel-card">
        <h4>Personalized Improvement Plan</h4>
        <p class="studio-helper">Highest-impact actions generated from your current gaps across CareerLaunch modules:</p>
        ${r.recommendations.map(rec => `
          <div class="studio-list-row">
            <div>
              <strong>${escapeHtml(rec.title)}</strong>
              <small>${escapeHtml(rec.reason)}</small>
            </div>
            ${rec.actionHref
              ? `<a href="${escapeHtml(rec.actionHref)}" class="studio-btn studio-btn-sm studio-btn-primary">${escapeHtml(rec.actionLabel)}</a>`
              : `<button type="button" class="studio-btn studio-btn-sm studio-btn-primary" data-hub-view="${escapeHtml(rec.actionView || "overview")}">${escapeHtml(rec.actionLabel)}</button>`}
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderProfileModule(snap) {
  const p = snap.profile;
  return `
    <div class="hub-panel-card">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h4 class="m-0">Student Account &amp; Shared Profile</h4>
          <small class="studio-helper m-0">Updates here automatically sync with Smart Job Matching, ATS target roles, and Career Readiness.</small>
        </div>
        <button type="button" class="studio-btn studio-btn-sm" data-hub-action="pull-skills-from-resume">Import Skills from Active Resume</button>
      </div>

      <div class="studio-field-grid">
        <div class="studio-field"><label for="hpFullName">Full Name</label><input id="hpFullName" class="studio-input" value="${escapeHtml(p.fullName)}"></div>
        <div class="studio-field"><label for="hpCareerGoal">Career Goal / Target Role</label><input id="hpCareerGoal" class="studio-input" value="${escapeHtml(p.careerGoal)}"></div>
        <div class="studio-field"><label for="hpDegree">Degree (used for Eligibility checks)</label><input id="hpDegree" class="studio-input" value="${escapeHtml(p.degree)}" placeholder="B.Tech / BCA / MCA / B.Sc CS"></div>
        <div class="studio-field"><label for="hpStream">Branch / Stream</label><input id="hpStream" class="studio-input" value="${escapeHtml(p.stream)}"></div>
        <div class="studio-field"><label for="hpCgpa">Current CGPA</label><input id="hpCgpa" type="number" step="0.1" min="0" max="10" class="studio-input" value="${escapeHtml(p.cgpa)}"></div>
        <div class="studio-field"><label for="hpGradYear">Graduation Year</label><input id="hpGradYear" type="number" min="2020" max="2030" class="studio-input" value="${escapeHtml(p.graduationYear)}"></div>
        <div class="studio-field is-full"><label for="hpSkills">Verified Profile Skills (comma-separated)</label><input id="hpSkills" class="studio-input" value="${escapeHtml((p.skills || []).join(", "))}"></div>
      </div>

      <div class="mt-3 d-flex justify-content-end gap-2">
        <button type="button" class="studio-btn studio-btn-primary" data-hub-action="save-profile">Save Profile &amp; Recalculate Matches</button>
      </div>
    </div>
  `;
}

function renderHub() {
  const snap = getPlatformSnapshot();
  if (hubReadinessBadgeEl) {
    hubReadinessBadgeEl.textContent = snap.readiness.overallScore !== null ? `${snap.readiness.overallScore}%` : "Not assessed";
  }
  hubTabsEl?.querySelectorAll("[data-hub-tab]").forEach(btn => {
    const active = btn.dataset.hubTab === uiState.activeView;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });
  if (!hubBodyEl) return;

  if (uiState.activeView === "ats-checker") hubBodyEl.innerHTML = renderAtsChecker(snap);
  else if (uiState.activeView === "jobs") hubBodyEl.innerHTML = renderJobExplorer(snap);
  else if (uiState.activeView === "job-match") hubBodyEl.innerHTML = renderJobMatching(snap);
  else if (uiState.activeView === "interviews") hubBodyEl.innerHTML = renderInterviewsModule(snap);
  else if (uiState.activeView === "readiness") hubBodyEl.innerHTML = renderReadinessModule(snap);
  else if (uiState.activeView === "profile") hubBodyEl.innerHTML = renderProfileModule(snap);
  else hubBodyEl.innerHTML = renderOverview(snap);
}

function switchHubView(viewName) {
  uiState.activeView = viewName;
  renderHub();
}

/* ==========================================================================
   Events & Reactive Module Integration
   ========================================================================== */
hubTabsEl?.addEventListener("click", event => {
  const btn = event.target.closest("[data-hub-tab]");
  if (!btn) return;
  switchHubView(btn.dataset.hubTab);
});

hubBodyEl?.addEventListener("input", event => {
  const el = event.target;
  if (!(el instanceof HTMLElement)) return;
  if (el.id === "hubAtsExtractedText") uiState.atsInputText = el.value;
  else if (el.id === "hubAtsJdText") uiState.atsJdText = el.value;
  else if (el.id === "hubIvAnswerBox") uiState.interviewAnswerText = el.value;
  else if (el.id === "hubJobSearch") uiState.jobFilters.q = el.value;
  else if (el.id === "hubJobLocation") uiState.jobFilters.location = el.value;
});

hubBodyEl?.addEventListener("change", async event => {
  const el = event.target;
  if (el instanceof HTMLInputElement && el.id === "hubAtsFileInput") {
    const file = el.files?.[0];
    if (!file) return;
    uiState.atsSourceName = file.name;
    const { text, warning } = await extractTextFromResumeFile(file);
    uiState.atsInputText = text;
    uiState.atsParseWarning = warning;
    renderHub();
    showHubNotice(warning || `Extracted text from ${file.name}. Click "Analyze ATS Compatibility" to run the check.`);
    return;
  }
  if (el.id === "hubJobCategory") { uiState.jobFilters.category = el.value; renderHub(); }
  else if (el.id === "hubJobExperience") { uiState.jobFilters.experience = el.value; renderHub(); }
  else if (el.id === "hubJobWorkMode") { uiState.jobFilters.workMode = el.value; renderHub(); }
  else if (el.id === "hubJobMinLpa") { uiState.jobFilters.minLpa = Number(el.value); renderHub(); }
  else if (el.id === "hubJobSearch" || el.id === "hubJobLocation") { renderHub(); }
  else if (el.id === "hubIvRoleSelect") { uiState.interviewRole = el.value; uiState.interviewQIndex = 0; uiState.customFollowUp = ""; renderHub(); }
  else if (el.id === "hubIvDiffSelect") { uiState.interviewDifficulty = el.value; renderHub(); }
});

hubBodyEl?.addEventListener("keydown", event => {
  if ((event.target?.id === "hubJobSearch" || event.target?.id === "hubJobLocation") && event.key === "Enter") {
    event.preventDefault();
    renderHub();
  }
});

hubBodyEl?.addEventListener("click", async event => {
  const btn = event.target.closest("button");
  if (!btn) return;

  if (btn.dataset.hubView) {
    switchHubView(btn.dataset.hubView);
    return;
  }
  if (btn.dataset.jumpHref) {
    const target = document.querySelector(btn.dataset.jumpHref);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (btn.dataset.hubAddSkill) {
    addSkillToProfileAndResume(btn.dataset.hubAddSkill);
    showHubNotice(`Added "${btn.dataset.hubAddSkill}" to your Profile & Resume. Job matches updated.`);
    renderHub();
    return;
  }
  if (btn.dataset.hubSaveJob) {
    await toggleSavedJob(btn.dataset.hubSaveJob);
    renderHub();
    return;
  }
  if (btn.dataset.hubApplyJob) {
    const snap = getPlatformSnapshot();
    const job = snap.jobs.find(j => j.id === btn.dataset.hubApplyJob);
    if (job) {
      await trackJobApplication(job);
      showHubNotice(`Tracked "${job.title}" in Application Reminders (Deadline: ${job.deadline}).`);
      renderHub();
    }
    return;
  }
  if (btn.dataset.hubPracticeJob) {
    const snap = getPlatformSnapshot();
    const job = snap.matches.find(j => j.id === btn.dataset.hubPracticeJob);
    if (job && typeof window.startResumeInterview === "function") {
      const skillsText = job.requiredSkills.slice(0, 4).join(", ");
      window.startResumeInterview({
        tag: job.category,
        persona: "technical",
        role: `${job.title} @ ${job.company}`,
        prompts: [
          {
            question: `Walk through how your skills in ${skillsText} fit our ${job.title} role.`,
            sampleAnswer: `I have built projects using ${skillsText}, and in my recent project I focused on clean architecture and verified functionality.`
          },
          {
            question: `What challenges did you solve when working with ${job.requiredSkills[0] || "JavaScript"} and ${job.requiredSkills[1] || "SQL"}?`,
            sampleAnswer: `In my recent build, I validated inputs on both client and server and tested edge cases systematically.`
          }
        ],
        adviceTitle: `Tailor your answers for ${job.title}.`,
        advice: `Emphasize your experience with ${skillsText} and connect one concrete project example.`,
        framework: "Role Fit · Tech Skill · Project · Result"
      }, true);
    }
    return;
  }
  if (btn.dataset.hubStudySubject !== undefined) {
    const idx = Number(btn.dataset.hubStudySubject);
    if (typeof window.startSubjectInterview === "function") {
      window.startSubjectInterview(idx, 0, true);
    }
    return;
  }
  if (btn.dataset.hubUseFollowup) {
    uiState.customFollowUp = btn.dataset.hubUseFollowup;
    uiState.interviewQIndex = 0;
    uiState.interviewAnswerText = "";
    renderHub();
    return;
  }

  const action = btn.dataset.hubAction;
  if (action === "load-active-resume-text") {
    const { activeResume } = readStoredResumesLocal();
    if (activeResume) {
      uiState.atsInputText = resumeObjectToPlainText(activeResume);
      uiState.atsSourceName = activeResume.title || "Active Studio Resume";
      uiState.atsParseWarning = "";
      renderHub();
      showHubNotice("Loaded text from your active Resume Studio document.");
    }
  } else if (action === "run-ats-analyze") {
    if (!uiState.atsInputText.trim()) {
      showHubNotice("Paste resume text or upload a file before analyzing.");
      return;
    }
    await runAtsCheckAndSave({
      text: uiState.atsInputText,
      jobDescription: uiState.atsJdText,
      sourceName: uiState.atsSourceName
    });
    showHubNotice("ATS compatibility estimate updated and synced to Readiness Score.");
    renderHub();
  } else if (action === "toggle-saved-only") {
    uiState.jobFilters.savedOnly = !uiState.jobFilters.savedOnly;
    renderHub();
  } else if (action === "save-job-alert") {
    await createJobAlert(uiState.jobFilters.q || uiState.jobFilters.category, uiState.jobFilters.location || "India / Remote");
    showHubNotice("Job alert saved cleanly.");
    renderHub();
  } else if (action === "prev-iv-q") {
    const qs = getCurrentMockQuestions(getPlatformSnapshot());
    uiState.interviewQIndex = (uiState.interviewQIndex - 1 + qs.length) % qs.length;
    uiState.customFollowUp = "";
    renderHub();
  } else if (action === "next-iv-q") {
    const qs = getCurrentMockQuestions(getPlatformSnapshot());
    uiState.interviewQIndex = (uiState.interviewQIndex + 1) % qs.length;
    uiState.customFollowUp = "";
    renderHub();
  } else if (action === "voice-iv-answer") {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      showHubNotice("Voice dictation requires Chrome or Edge.");
      return;
    }
    if (uiState.recognition && uiState.voiceListening) {
      uiState.recognition.stop();
      return;
    }
    const rec = new Recognition();
    rec.lang = "en-IN";
    uiState.recognition = rec;
    uiState.voiceListening = true;
    renderHub();
    rec.onresult = ev => {
      const spoken = ev.results?.[0]?.[0]?.transcript?.trim();
      if (spoken) {
        uiState.interviewAnswerText = uiState.interviewAnswerText ? `${uiState.interviewAnswerText} ${spoken}` : spoken;
        renderHub();
      }
    };
    rec.onend = () => {
      uiState.voiceListening = false;
      uiState.recognition = null;
      renderHub();
    };
    try { rec.start(); } catch { uiState.voiceListening = false; renderHub(); }
  } else if (action === "submit-iv-answer") {
    if (!uiState.interviewAnswerText.trim()) {
      showHubNotice("Please enter or dictate your answer first.");
      return;
    }
    const snap = getPlatformSnapshot();
    const qs = getCurrentMockQuestions(snap);
    const currentQ = qs[Math.max(0, Math.min(qs.length - 1, uiState.interviewQIndex))];
    uiState.latestFeedback = await submitMockInterviewAnswer({
      question: currentQ.question,
      role: uiState.interviewRole,
      difficulty: uiState.interviewDifficulty,
      answer: uiState.interviewAnswerText,
      expectedConcepts: currentQ.concepts
    });
    showHubNotice(`Evaluated answer (${uiState.latestFeedback.overallScore}/100) and updated Career Readiness Score.`);
    renderHub();
  } else if (action === "open-3d-voice-room") {
    document.getElementById("ai-interview")?.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (action === "pull-skills-from-resume") {
    const { activeResume } = readStoredResumesLocal();
    const rSkills = activeResume?.data?.skills || [];
    const snap = getPlatformSnapshot();
    const merged = [...new Set([...(snap.profile.skills || []), ...rSkills])];
    await saveStudentProfile({ skills: merged });
    showHubNotice(`Synced ${merged.length} skills from your active resume to Profile & Smart Job Match.`);
    renderHub();
  } else if (action === "save-profile") {
    const fullName = document.getElementById("hpFullName")?.value?.trim() || "Madhu Kumar";
    const careerGoal = document.getElementById("hpCareerGoal")?.value?.trim() || "Software Engineer";
    const degree = document.getElementById("hpDegree")?.value?.trim() || "B.Tech";
    const stream = document.getElementById("hpStream")?.value?.trim() || "Computer Science";
    const cgpa = Number(document.getElementById("hpCgpa")?.value) || 0;
    const graduationYear = Number(document.getElementById("hpGradYear")?.value) || 2026;
    const skills = (document.getElementById("hpSkills")?.value || "")
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);
    await saveStudentProfile({ fullName, careerGoal, degree, stream, cgpa, graduationYear, skills });
    showHubNotice("Student profile saved — Job Matches & Readiness Score recalculated.");
    renderHub();
  }
});

/* Cross-Module Shared Intelligence Sync */
window.addEventListener("careerlaunch:resume-updated", () => {
  const { activeResume } = readStoredResumesLocal();
  if (activeResume?.data?.skills?.length) {
    const snap = getPlatformSnapshot();
    const merged = [...new Set([...(snap.profile.skills || []), ...activeResume.data.skills])];
    saveStudentProfile({
      fullName: activeResume.data.personal?.fullName || snap.profile.fullName,
      careerGoal: activeResume.data.personal?.role || snap.profile.careerGoal,
      skills: merged
    });
  } else {
    renderHub();
  }
});

window.addEventListener("careerlaunch:quiz-completed", event => {
  const score = event?.detail?.score ?? 0;
  const total = event?.detail?.total ?? 5;
  recordQuizScore(score, total);
});

window.addEventListener("careerlaunch:platform-updated", () => {
  renderHub();
});

window.addEventListener("careerlaunch:unlocked", () => {
  syncPlatformFromServer();
});

window.openCareerHubView = viewName => {
  switchHubView(viewName);
  document.getElementById("career-hub")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

renderHub();
syncPlatformFromServer();
