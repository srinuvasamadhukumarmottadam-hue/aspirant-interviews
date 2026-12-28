import { getApiBaseUrl } from "./api-config.js";

const PLATFORM_STORAGE_KEY = "careerlaunch-platform-state-v1";
const RESUME_STORAGE_KEY = "careerlaunch-resume-studio-v1";

export const FALLBACK_DEMO_JOBS = [
  {
    id: "job_frontend_fresher",
    title: "Frontend Developer (Fresher)",
    company: "Example Technologies Pvt. Ltd.",
    category: "Software",
    location: "Hyderabad, India",
    workMode: "Full-time · Hybrid",
    experienceLevel: "Fresher",
    salaryLabel: "₹3.5 – 5.5 LPA",
    salaryMinLpa: 3.5,
    salaryMaxLpa: 5.5,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-20",
    deadline: "2027-01-15",
    applyUrl: "https://www.linkedin.com/jobs/",
    eligibility: { degrees: ["B.Tech", "B.E.", "B.Sc CS", "BCA", "MCA"], minCgpa: 6.5, gradYears: [2024, 2025, 2026], note: "Final-year or recent CS/IT graduates (6.5+ CGPA)." },
    requiredSkills: ["HTML5", "CSS3", "JavaScript", "React", "Git"],
    preferredSkills: ["TypeScript", "REST APIs", "Responsive Design", "Accessibility"],
    description: "Build responsive web interfaces in React and JavaScript, collaborate with UI designers, integrate REST APIs cleanly, and follow clean accessibility and Git workflows."
  },
  {
    id: "job_swe_fresher",
    title: "Associate Software Engineer",
    company: "Kiran Cloud Systems (Demo)",
    category: "Software",
    location: "Bengaluru, India",
    workMode: "Full-time · On-site",
    experienceLevel: "Fresher",
    salaryLabel: "₹4.5 – 7 LPA",
    salaryMinLpa: 4.5,
    salaryMaxLpa: 7,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-22",
    deadline: "2027-01-25",
    applyUrl: "https://www.naukri.com/",
    eligibility: { degrees: ["B.Tech", "B.E.", "MCA", "M.Tech"], minCgpa: 7.0, gradYears: [2025, 2026], note: "B.Tech / M.Tech / MCA 2025–2026 batch with minimum 7.0 CGPA." },
    requiredSkills: ["Java", "Data Structures", "SQL", "OOP", "Git"],
    preferredSkills: ["Node.js", "REST APIs", "PostgreSQL", "Unit Testing"],
    description: "Write reliable backend services in Java or Node.js, model relational database schemas in SQL/PostgreSQL, and debug core API integrations."
  },
  {
    id: "job_fullstack_intern",
    title: "Web Development Intern",
    company: "Deccan Startup Studio (Demo)",
    category: "Internships",
    location: "Remote · India",
    workMode: "Internship · Remote",
    experienceLevel: "Internship",
    salaryLabel: "₹15k – 22k / mo",
    salaryMinLpa: 2.0,
    salaryMaxLpa: 2.6,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-24",
    deadline: "2027-01-12",
    applyUrl: "https://internshala.com/",
    eligibility: { degrees: ["B.Tech", "B.E.", "BCA", "B.Sc", "MCA"], minCgpa: 0, gradYears: [2025, 2026, 2027], note: "Open to pre-final & final-year students across India." },
    requiredSkills: ["HTML5", "CSS3", "JavaScript", "Node.js", "SQL"],
    preferredSkills: ["React", "Git", "REST APIs"],
    description: "6-month paid remote internship contributing to student dashboard modules, form validation, and Node/SQL REST endpoints."
  },
  {
    id: "job_java_backend",
    title: "Java Backend Developer (Junior)",
    company: "FinEdge Payments India (Demo)",
    category: "Programming",
    location: "Chennai, India",
    workMode: "Full-time · Hybrid",
    experienceLevel: "0–1 Years",
    salaryLabel: "₹5 – 8 LPA",
    salaryMinLpa: 5,
    salaryMaxLpa: 8,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-21",
    deadline: "2027-01-30",
    applyUrl: "https://www.linkedin.com/jobs/",
    eligibility: { degrees: ["B.Tech", "B.E.", "MCA"], minCgpa: 7.5, gradYears: [2024, 2025, 2026], note: "Requires B.Tech / B.E. / MCA with 7.5+ CGPA." },
    requiredSkills: ["Java", "Spring Boot", "SQL", "PostgreSQL", "REST APIs"],
    preferredSkills: ["Docker", "Redis", "Microservices", "Unit Testing"],
    description: "Design secure payment microservice APIs in Java & Spring Boot with PostgreSQL transactions and automated unit tests."
  },
  {
    id: "job_python_dev",
    title: "Python Developer (Fresher)",
    company: "Aether Data Works (Demo)",
    category: "Programming",
    location: "Pune, India",
    workMode: "Full-time · Hybrid",
    experienceLevel: "Fresher",
    salaryLabel: "₹4 – 6 LPA",
    salaryMinLpa: 4,
    salaryMaxLpa: 6,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-19",
    deadline: "2027-01-18",
    applyUrl: "https://www.linkedin.com/jobs/",
    eligibility: { degrees: ["B.Tech", "B.E.", "B.Sc CS", "MCA"], minCgpa: 6.0, gradYears: [2024, 2025, 2026], note: "Computer Science or IT degree with 6.0+ CGPA." },
    requiredSkills: ["Python", "SQL", "REST APIs", "Git"],
    preferredSkills: ["Linux", "Docker", "Pandas", "Unit Testing"],
    description: "Build backend automation scripts, clean REST integrations, and SQL data pipelines using Python."
  },
  {
    id: "job_data_analyst",
    title: "Junior Data Analyst",
    company: "InsightPulse Analytics (Demo)",
    category: "Data",
    location: "Bengaluru, India",
    workMode: "Full-time · Remote",
    experienceLevel: "Fresher",
    salaryLabel: "₹4 – 6.5 LPA",
    salaryMinLpa: 4,
    salaryMaxLpa: 6.5,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-23",
    deadline: "2027-01-20",
    applyUrl: "https://www.linkedin.com/jobs/",
    eligibility: { degrees: ["B.Tech", "B.E.", "B.Sc", "BCA", "MCA", "MBA"], minCgpa: 6.5, gradYears: [2024, 2025, 2026], note: "Strong quantitative degree with SQL & Python reporting projects." },
    requiredSkills: ["SQL", "Python", "Excel", "Data Visualization"],
    preferredSkills: ["Pandas", "Power BI", "PostgreSQL", "Statistics"],
    description: "Transform raw product and campus metrics into executive dashboards using SQL queries, Python notebooks, and BI charts."
  },
  {
    id: "job_uiux_designer",
    title: "Junior UI/UX Designer",
    company: "PixelCraft Labs (Demo)",
    category: "Design",
    location: "Mumbai, India",
    workMode: "Full-time · Hybrid",
    experienceLevel: "Fresher",
    salaryLabel: "₹3.8 – 5.5 LPA",
    salaryMinLpa: 3.8,
    salaryMaxLpa: 5.5,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-25",
    deadline: "2027-01-22",
    applyUrl: "https://dribbble.com/jobs",
    eligibility: { degrees: ["B.Des", "B.Tech", "BCA", "B.Sc"], minCgpa: 0, gradYears: [2024, 2025, 2026], note: "Portfolio of 2+ clean web/mobile case studies required." },
    requiredSkills: ["Figma", "Wireframing", "Prototyping", "Responsive Design"],
    preferredSkills: ["Design Systems", "HTML5", "CSS3", "Accessibility"],
    description: "Create user flows, interactive Figma prototypes, and responsive UI component libraries for SaaS web tools."
  },
  {
    id: "job_qa_engineer",
    title: "QA & Test Automation Trainee",
    company: "VerifyFast Systems (Demo)",
    category: "Testing",
    location: "Hyderabad, India",
    workMode: "Full-time · On-site",
    experienceLevel: "Fresher",
    salaryLabel: "₹3.2 – 4.8 LPA",
    salaryMinLpa: 3.2,
    salaryMaxLpa: 4.8,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-18",
    deadline: "2027-01-19",
    applyUrl: "https://www.naukri.com/",
    eligibility: { degrees: ["B.Tech", "B.E.", "BCA", "MCA", "B.Sc CS"], minCgpa: 6.0, gradYears: [2024, 2025, 2026], note: "Graduates with foundational programming & SQL testing skills." },
    requiredSkills: ["Java", "SQL", "Unit Testing", "Git", "REST APIs"],
    preferredSkills: ["JavaScript", "Linux", "Debugging"],
    description: "Write structured test plans, automate regression test suites, validate REST payloads, and verify UI fixes before release."
  },
  {
    id: "job_fullstack_fresher",
    title: "Full-Stack Developer (Trainee)",
    company: "NexaBuild Digital (Demo)",
    category: "Software",
    location: "Remote · India",
    workMode: "Full-time · Remote",
    experienceLevel: "Fresher",
    salaryLabel: "₹4 – 6 LPA",
    salaryMinLpa: 4,
    salaryMaxLpa: 6,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-26",
    deadline: "2027-02-01",
    applyUrl: "https://www.linkedin.com/jobs/",
    eligibility: { degrees: ["B.Tech", "B.E.", "MCA", "BCA"], minCgpa: 6.5, gradYears: [2025, 2026], note: "2025/2026 graduates with deployed full-stack projects." },
    requiredSkills: ["JavaScript", "React", "Node.js", "SQL", "REST APIs", "Git"],
    preferredSkills: ["PostgreSQL", "TypeScript", "Authentication"],
    description: "Own end-to-end delivery of customer-facing React views, Node.js APIs, authentication, and PostgreSQL queries."
  },
  {
    id: "job_data_intern",
    title: "Data Science & Python Intern",
    company: "VedaMetrics Lab (Demo)",
    category: "Internships",
    location: "Hyderabad, India",
    workMode: "Internship · Hybrid",
    experienceLevel: "Internship",
    salaryLabel: "₹18k – 25k / mo",
    salaryMinLpa: 2.2,
    salaryMaxLpa: 3.0,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-24",
    deadline: "2027-01-16",
    applyUrl: "https://internshala.com/",
    eligibility: { degrees: ["B.Tech", "B.E.", "B.Sc", "MCA", "M.Sc"], minCgpa: 7.0, gradYears: [2025, 2026, 2027], note: "Pre-final or final-year student with Python & SQL project." },
    requiredSkills: ["Python", "SQL", "Pandas", "Statistics"],
    preferredSkills: ["NumPy", "Data Visualization", "Git"],
    description: "Clean datasets, run exploratory statistical analysis, and collaborate on dashboard metrics for education analytics."
  }
];

export const DEFAULT_PROFILE = {
  fullName: "Madhu Kumar",
  degree: "B.Tech",
  stream: "Computer Science & Engineering",
  college: "JNTU Hyderabad",
  cgpa: 8.4,
  graduationYear: 2026,
  careerGoal: "Software Engineer (Fresher)",
  preferredRoles: ["Software Engineer", "Full-Stack Developer", "Frontend Developer"],
  preferredLocations: ["Hyderabad", "Bengaluru", "Remote"],
  preferredModes: ["Hybrid", "Remote"],
  skills: ["JavaScript", "HTML5", "CSS3", "React", "Node.js", "Java", "SQL", "PostgreSQL", "Git", "REST APIs", "Data Structures", "OOP"]
};

const KNOWN_KEYWORDS = [
  "HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Node.js", "Express",
  "Java", "Spring Boot", "Python", "SQL", "PostgreSQL", "MongoDB", "Git",
  "REST APIs", "Docker", "Linux", "Data Structures", "OOP", "Unit Testing",
  "Responsive Design", "Accessibility", "Figma", "Pandas", "Statistics",
  "Authentication", "CI/CD", "Debugging", "Redis", "Microservices"
];

const ACTION_VERBS = [
  "architected", "automated", "built", "collaborated", "created", "delivered",
  "designed", "developed", "engineered", "enhanced", "executed", "implemented",
  "improved", "integrated", "launched", "led", "maintained", "optimized",
  "reduced", "refactored", "resolved", "scaled", "shipped", "streamlined", "tested"
];

const storeState = {
  profile: { ...DEFAULT_PROFILE },
  jobs: [...FALLBACK_DEMO_JOBS],
  savedJobs: [],
  applications: [],
  jobAlerts: [],
  atsReports: [],
  interviewHistory: [],
  quizResult: null,
  readiness: null
};

export function readStoredResumesLocal() {
  try {
    const raw = localStorage.getItem(RESUME_STORAGE_KEY);
    if (!raw) return { resumes: [], activeResume: null };
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed?.resumes) ? parsed.resumes : [];
    const active = list.find(r => r.id === parsed?.activeResumeId) || list[0] || null;
    return { resumes: list, activeResume: active };
  } catch {
    return { resumes: [], activeResume: null };
  }
}

export function resumeObjectToPlainText(resume) {
  if (!resume?.data) return "";
  const d = resume.data;
  const p = d.personal || {};
  const parts = [
    p.fullName,
    p.role,
    [p.email, p.phone, p.location, p.linkedin, p.github].filter(Boolean).join(" | "),
    d.summary ? `Summary\n${d.summary}` : "",
    Array.isArray(d.education) && d.education.length
      ? `Education\n${d.education.map(e => `${e.degree} — ${e.institution} (${e.duration}) ${e.grade} ${e.highlights}`).join("\n")}`
      : "",
    Array.isArray(d.skills) && d.skills.length ? `Technical Skills\n${d.skills.join(", ")}` : "",
    Array.isArray(d.projects) && d.projects.length
      ? `Projects\n${d.projects.map(pr => `${pr.title} (${pr.stack})\n${(pr.bullets || []).join("\n")}`).join("\n")}`
      : "",
    Array.isArray(d.experience) && d.experience.length
      ? `Experience\n${d.experience.map(ex => `${ex.role} at ${ex.company} (${ex.duration})\n${(ex.bullets || []).join("\n")}`).join("\n")}`
      : "",
    Array.isArray(d.certifications) && d.certifications.length ? `Certifications\n${d.certifications.join("\n")}` : ""
  ];
  return parts.filter(Boolean).join("\n\n");
}

function persistLocalPlatform() {
  try {
    localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify({
      profile: storeState.profile,
      savedJobs: storeState.savedJobs,
      applications: storeState.applications,
      jobAlerts: storeState.jobAlerts,
      atsReports: storeState.atsReports,
      interviewHistory: storeState.interviewHistory,
      quizResult: storeState.quizResult
    }));
  } catch {
    // Ignore restricted storage.
  }
}

function hydrateLocalPlatform() {
  try {
    const raw = localStorage.getItem(PLATFORM_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed?.profile) storeState.profile = { ...DEFAULT_PROFILE, ...parsed.profile };
    if (Array.isArray(parsed?.savedJobs)) storeState.savedJobs = parsed.savedJobs;
    if (Array.isArray(parsed?.applications)) storeState.applications = parsed.applications;
    if (Array.isArray(parsed?.jobAlerts)) storeState.jobAlerts = parsed.jobAlerts;
    if (Array.isArray(parsed?.atsReports)) storeState.atsReports = parsed.atsReports;
    if (Array.isArray(parsed?.interviewHistory)) storeState.interviewHistory = parsed.interviewHistory;
    if (parsed?.quizResult) storeState.quizResult = parsed.quizResult;
  } catch {
    // Keep clean defaults.
  }
}

export function matchJobsClient(profile = storeState.profile, jobs = storeState.jobs) {
  const { activeResume } = readStoredResumesLocal();
  const resumeSkills = Array.isArray(activeResume?.data?.skills) ? activeResume.data.skills : [];
  const combined = [...new Set([...(profile.skills || []), ...resumeSkills].filter(Boolean))];
  const ownedLower = new Set(combined.map(s => s.toLowerCase()));
  const studentCgpa = Number(profile.cgpa) || 0;
  const studentDegree = String(profile.degree || "").toLowerCase();
  const studentGradYear = Number(profile.graduationYear) || 0;

  return jobs.map(job => {
    const req = job.requiredSkills || [];
    const pref = job.preferredSkills || [];
    const matchedRequired = req.filter(s => ownedLower.has(s.toLowerCase()));
    const missingRequired = req.filter(s => !ownedLower.has(s.toLowerCase()));
    const matchedPreferred = pref.filter(s => ownedLower.has(s.toLowerCase()));

    const reqRatio = req.length ? matchedRequired.length / req.length : 1;
    const prefRatio = pref.length ? matchedPreferred.length / pref.length : 0;
    const skillMatchPercent = Math.round((reqRatio * 0.8 + prefRatio * 0.2) * 100);

    const eligibilityIssues = [];
    if (job.eligibility?.minCgpa && studentCgpa > 0 && studentCgpa < job.eligibility.minCgpa) {
      eligibilityIssues.push(`Requires minimum ${job.eligibility.minCgpa} CGPA (your profile: ${studentCgpa})`);
    } else if (job.eligibility?.minCgpa && !studentCgpa) {
      eligibilityIssues.push(`Check CGPA requirement (${job.eligibility.minCgpa}+)`);
    }
    if (Array.isArray(job.eligibility?.degrees) && studentDegree) {
      const degOk = job.eligibility.degrees.some(d => studentDegree.includes(d.toLowerCase()) || d.toLowerCase().includes(studentDegree));
      if (!degOk) eligibilityIssues.push(`Requires degree: ${job.eligibility.degrees.join(" / ")}`);
    }
    if (Array.isArray(job.eligibility?.gradYears) && studentGradYear && !job.eligibility.gradYears.includes(studentGradYear)) {
      eligibilityIssues.push(`Eligible batches: ${job.eligibility.gradYears.join(", ")}`);
    }
    return {
      ...job,
      isIllustrativeMatch: true,
      skillMatchPercent,
      matchedSkills: [...matchedRequired, ...matchedPreferred],
      missingSkills: missingRequired,
      eligible: eligibilityIssues.length === 0,
      eligibilityIssues
    };
  }).sort((a, b) => (a.eligible !== b.eligible ? (a.eligible ? -1 : 1) : b.skillMatchPercent - a.skillMatchPercent));
}

export function computeReadinessClient() {
  const { resumes, activeResume } = readStoredResumesLocal();
  const list = activeResume ? [activeResume, ...resumes.filter(r => r.id !== activeResume.id)] : resumes;
  const r0 = list[0];
  let resumeQualityRaw = null;
  if (r0?.data) {
    const d = r0.data;
    const hasAny = Boolean(d.personal?.fullName?.trim() || d.summary?.trim() || d.skills?.length || d.projects?.some(p => p.title?.trim()));
    if (hasAny) {
      let sc = 0;
      if (d.personal?.fullName?.trim() && d.personal?.email?.includes("@")) sc += 20;
      if ((d.summary || "").trim().split(/\s+/).length >= 18) sc += 20;
      if (Array.isArray(d.education) && d.education.some(e => e.degree?.trim())) sc += 15;
      if (Array.isArray(d.skills) && d.skills.length >= 6) sc += 20;
      if (Array.isArray(d.projects) && d.projects.filter(p => p.title?.trim()).length >= 2) sc += 25;
      else if (Array.isArray(d.projects) && d.projects.some(p => p.title?.trim())) sc += 15;
      resumeQualityRaw = Math.min(100, sc);
    }
  }

  const latestAts = storeState.atsReports?.[0]?.overallScore ?? null;
  const combinedSkillsCount = new Set([...(storeState.profile.skills || []), ...(r0?.data?.skills || [])]).size;
  const technicalSkillsScore = combinedSkillsCount > 0 ? Math.min(100, Math.round((combinedSkillsCount / 10) * 100)) : null;

  const interviewRuns = storeState.interviewHistory || [];
  const interviewScore = interviewRuns.length
    ? Math.round(interviewRuns.slice(0, 5).reduce((s, x) => s + (x.overallScore || 0), 0) / Math.min(5, interviewRuns.length))
    : null;

  const matches = matchJobsClient(storeState.profile, storeState.jobs);
  const eligible = matches.filter(m => m.eligible);
  const jobMatchScore = combinedSkillsCount > 0 && eligible.length
    ? Math.round(eligible.slice(0, 3).reduce((s, m) => s + m.skillMatchPercent, 0) / Math.min(3, eligible.length))
    : null;

  const quizScore = storeState.quizResult?.total > 0
    ? Math.round((storeState.quizResult.score / storeState.quizResult.total) * 100)
    : null;

  const categories = [
    { key: "resumeQuality", label: "Resume Quality", weight: 20, score: resumeQualityRaw, actionLabel: "Open Resume Studio", actionHref: "#resume-builder" },
    { key: "atsCompatibility", label: "ATS Compatibility", weight: 15, score: latestAts, actionLabel: "Run ATS Check", actionView: "ats-checker" },
    { key: "technicalSkills", label: "Technical Skills", weight: 20, score: technicalSkillsScore, actionLabel: "Edit Skills", actionView: "profile" },
    { key: "interviewPerformance", label: "Interview Performance", weight: 20, score: interviewScore, actionLabel: "Practice Mock Interview", actionView: "interviews" },
    { key: "jobMatch", label: "Job Eligibility & Match", weight: 15, score: jobMatchScore, actionLabel: "View Smart Matches", actionView: "job-match" },
    { key: "aptitudeComm", label: "Aptitude & Communication", weight: 10, score: quizScore, actionLabel: "Take 5-Question Quiz", actionHref: "#practice" }
  ];

  let assessedWeight = 0;
  let weightedSum = 0;
  for (const c of categories) {
    if (c.score !== null) {
      assessedWeight += c.weight;
      weightedSum += c.score * c.weight;
    }
  }
  const overallScore = assessedWeight > 0 ? Math.round(weightedSum / assessedWeight) : null;
  const assessedCount = categories.filter(c => c.score !== null).length;
  const nextTarget = overallScore === null ? 75 : Math.min(95, Math.max(75, Math.ceil((overallScore + 8) / 5) * 5));

  const recommendations = [];
  if (matches[0]?.missingSkills?.length) {
    recommendations.push({
      priority: "Recommended",
      title: `Close skill gaps for ${matches[0].title}`,
      reason: `${matches[0].skillMatchPercent}% skill match today. Missing: ${matches[0].missingSkills.slice(0, 3).join(", ")}.`,
      actionLabel: "Smart Match",
      actionView: "job-match"
    });
  }
  for (const c of categories) {
    if (c.score === null) {
      recommendations.push({
        priority: "Assess",
        title: `Complete ${c.label}`,
        reason: `Currently not assessed yet (${c.weight}% readiness weight).`,
        actionLabel: c.actionLabel,
        actionView: c.actionView || null,
        actionHref: c.actionHref || null
      });
    } else if (c.score < 75) {
      recommendations.push({
        priority: "Improve",
        title: `Boost ${c.label} (${c.score}%)`,
        reason: `Improving ${c.label} pushes your readiness toward ${nextTarget}%.`,
        actionLabel: c.actionLabel,
        actionView: c.actionView || null,
        actionHref: c.actionHref || null
      });
    }
  }
  storeState.readiness = {
    overallScore,
    assessedWeight,
    assessedCount,
    totalCategories: categories.length,
    nextTarget,
    categories,
    recommendations: recommendations.slice(0, 4),
    isEstimate: true,
    note: "Guidance estimate from assessed data only — unassessed modules stay marked 'Not assessed yet'."
  };
  return storeState.readiness;
}

export function analyzeAtsLocal(text, jobDescription = "", sourceName = "Active Resume") {
  const cleanText = String(text || "").trim();
  const lower = cleanText.toLowerCase();
  const jdLower = String(jobDescription || "").toLowerCase();

  const sections = [
    { name: "Contact Info (Email / Phone)", found: /@/.test(cleanText) && /\d{7,}/.test(cleanText) },
    { name: "Summary / Objective", found: /\b(summary|objective|profile)\b/i.test(cleanText) },
    { name: "Education", found: /\b(education|b\.?tech|bachelor|degree|university|college|cgpa)\b/i.test(cleanText) },
    { name: "Technical Skills", found: /\b(skills|technologies|stack|tools|languages)\b/i.test(cleanText) },
    { name: "Projects / Experience", found: /\b(projects|experience|internship|worked)\b/i.test(cleanText) }
  ];
  const foundCount = sections.filter(s => s.found).length;
  const formattingScore = Math.min(100, Math.round((foundCount / sections.length) * 75 + (cleanText.length >= 400 ? 25 : Math.round((cleanText.length / 400) * 25))));
  const resumeKw = KNOWN_KEYWORDS.filter(kw => lower.includes(kw.toLowerCase()));
  const jdTarget = jdLower.trim()
    ? KNOWN_KEYWORDS.filter(kw => jdLower.includes(kw.toLowerCase()))
    : ["HTML5", "CSS3", "JavaScript", "React", "Node.js", "Java", "SQL", "Git", "REST APIs", "Data Structures"];

  const matchedKeywords = jdTarget.filter(kw => lower.includes(kw.toLowerCase()));
  const missingKeywords = jdTarget.filter(kw => !lower.includes(kw.toLowerCase()));
  const jdMatchScore = jdTarget.length ? Math.round((matchedKeywords.length / jdTarget.length) * 100) : 65;
  const skillsCoverage = Math.min(100, Math.round((resumeKw.length / 10) * 100));

  const verbHits = ACTION_VERBS.filter(v => new RegExp(`\\b${v}\\b`, "i").test(cleanText)).length;
  const metricHits = (cleanText.match(/\d+%|\d+\+|\b\d+\s*(users|ms|apis|hours|projects|clients|queries)\b/gi) || []).length;
  const relevantKeywords = Math.min(100, Math.round(verbHits * 11 + metricHits * 14 + resumeKw.length * 4));
  const overallScore = Math.max(0, Math.min(100, Math.round(relevantKeywords * 0.3 + skillsCoverage * 0.25 + formattingScore * 0.25 + jdMatchScore * 0.2)));

  const suggestions = [];
  sections.filter(s => !s.found).forEach(s => suggestions.push(`Add a clear "${s.name}" section heading.`));
  if (metricHits < 2) suggestions.push("Quantify at least 2 project outcomes (e.g., % latency reduction or scale).");
  if (verbHits < 3) suggestions.push("Start project bullets with strong action verbs (Built, Engineered, Optimized).");
  if (missingKeywords.length) suggestions.push(`Consider adding genuine matching keywords: ${missingKeywords.slice(0, 5).join(", ")}.`);

  return {
    id: `ats_${Date.now()}`,
    analyzedAt: new Date().toISOString(),
    sourceName,
    isEstimate: true,
    notice: "Transparent compatibility estimate calculated from keywords and structure — not a prediction from an employer's ATS.",
    overallScore,
    metrics: { relevantKeywords, skillsCoverage, formatting: formattingScore, jobDescriptionMatch: jdMatchScore },
    sections,
    matchedKeywords,
    missingKeywords,
    suggestions,
    wordCount: cleanText.split(/\s+/).filter(Boolean).length
  };
}

export function evaluateAnswerLocal({ question = "", role = "Software Engineer", difficulty = "Fresher", answer = "", expectedConcepts = [] }) {
  const clean = String(answer || "").trim();
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  const lower = clean.toLowerCase();
  const conceptHits = (expectedConcepts || []).filter(c => lower.includes(String(c).toLowerCase()));
  const conceptRatio = expectedConcepts.length ? conceptHits.length / expectedConcepts.length : Math.min(1, wordCount / 30);
  const hasStructure = /\b(first|second|then|finally|for example|such as|because|therefore|result|using)\b/i.test(clean);
  const hasExample = /\b(project|built|created|implemented|api|database|component|function|query|test)\b/i.test(clean);
  const hasMetric = /\d+%|\b(faster|reliable|clean|error|prevent|reduced|improved)\b/i.test(clean);

  const technicalAccuracy = Math.min(100, Math.round(40 + conceptRatio * 45 + (hasExample ? 15 : 0)));
  const clarity = Math.min(100, Math.round((wordCount >= 18 && wordCount <= 160 ? 68 : wordCount >= 8 ? 50 : 25) + (hasStructure ? 32 : 8)));
  const completeness = Math.min(100, Math.round(Math.min(60, wordCount * 1.4) + conceptRatio * 25 + (hasMetric ? 15 : 0)));
  const communicationQuality = Math.min(100, Math.round(45 + (hasStructure ? 25 : 0) + (hasExample ? 20 : 0) + (clean.endsWith(".") ? 10 : 0)));
  const overallScore = wordCount < 4 ? 20 : Math.round(technicalAccuracy * 0.35 + clarity * 0.25 + completeness * 0.25 + communicationQuality * 0.15);

  const tips = [];
  if (wordCount < 20) tips.push("Aim for 3–5 clear sentences covering the concept plus one project example.");
  if (!hasExample) tips.push("Reference a concrete project or coding implementation from your resume.");
  if (!hasStructure) tips.push("Order your explanation cleanly: Concept -> Example -> Outcome.");
  if (expectedConcepts.length && conceptHits.length < expectedConcepts.length) {
    tips.push(`Include key topics: ${expectedConcepts.filter(c => !conceptHits.includes(c)).join(", ")}.`);
  }
  if (!tips.length) tips.push("Strong structured response! Try speaking it smoothly in the 3D Voice Room next.");

  const followUp = conceptHits[0]
    ? `Follow-up: How would you test or debug ${conceptHits[0]} when inputs fail in your ${role} project?`
    : `Follow-up: Could you share one specific technical challenge from your projects?`;

  return {
    id: `iv_${Date.now()}`,
    evaluatedAt: new Date().toISOString(),
    role,
    difficulty,
    question,
    answerPreview: clean.slice(0, 260),
    wordCount,
    overallScore,
    rubric: { technicalAccuracy, clarity, completeness, communicationQuality },
    matchedConcepts: conceptHits,
    tips,
    followUp,
    note: "Rule-based feedback from your answer text only (does not score emotion or webcam traits)."
  };
}

/* Client-side text extraction for TXT, MD, DOCX (ZIP XML), and readable PDF streams */
export async function extractTextFromResumeFile(file) {
  if (!file) return { text: "", warning: "No file selected." };
  const name = (file.name || "").toLowerCase();

  if (name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".json")) {
    const text = await file.text();
    return { text: text.trim(), warning: "" };
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (name.endsWith(".docx")) {
    try {
      const xml = await extractDocxDocumentXml(bytes);
      if (!xml) {
        return { text: "", warning: "Could not locate document XML inside DOCX. Please paste text below." };
      }
      const text = xml
        .replace(/<\/w:p>/g, "\n")
        .replace(/<\/w:tr>/g, "\n")
        .replace(/<w:tab\/>/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/[ \t]{2,}/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
      return { text, warning: text.length < 40 ? "Extracted text looks very short — verify content below." : "" };
    } catch {
      return { text: "", warning: "Browser could not unpack compressed DOCX sections. Paste resume text below to analyze." };
    }
  }

  if (name.endsWith(".pdf")) {
    const raw = new TextDecoder("latin1").decode(bytes);
    const chunks = [];
    const tjRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
    let match;
    while ((match = tjRegex.exec(raw)) !== null) {
      chunks.push(unescapePdfString(match[1]));
    }
    const tjArrayRegex = /\[([^\]]+)\]\s*TJ/g;
    while ((match = tjArrayRegex.exec(raw)) !== null) {
      const inner = [...match[1].matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g)].map(m => unescapePdfString(m[1]));
      if (inner.length) chunks.push(inner.join(""));
    }
    let text = chunks.join(" ").replace(/\s{2,}/g, " ").trim();
    if (text.length < 50) {
      return {
        text,
        warning: "Compressed or image-based PDF detected. Paste or inspect resume text below for an accurate ATS check."
      };
    }
    return { text, warning: "" };
  }

  return { text: "", warning: "Supported upload formats: .pdf, .docx, .txt, .md. Or paste your text below." };
}

function unescapePdfString(s) {
  return s
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\([()\\])/g, "$1");
}

async function extractDocxDocumentXml(bytes) {
  const view = new DataView(bytes.buffer);
  let offset = 0;
  while (offset + 30 <= bytes.length) {
    if (view.getUint32(offset, true) !== 0x04034b50) break;
    const compression = view.getUint16(offset + 8, true);
    const compSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const fileName = new TextDecoder("utf-8").decode(bytes.subarray(offset + 30, offset + 30 + nameLen));
    const dataStart = offset + 30 + nameLen + extraLen;
    if (fileName === "word/document.xml" && compSize > 0) {
      const compressed = bytes.subarray(dataStart, dataStart + compSize);
      if (compression === 0) return new TextDecoder("utf-8").decode(compressed);
      if (compression === 8 && typeof DecompressionStream !== "undefined") {
        const ds = new DecompressionStream("deflate-raw");
        const writer = ds.writable.getWriter();
        writer.write(compressed);
        writer.close();
        const out = await new Response(ds.readable).arrayBuffer();
        return new TextDecoder("utf-8").decode(out);
      }
      return null;
    }
    offset = dataStart + compSize;
  }
  return null;
}

/* API & State Sync Helpers */
function emitPlatformUpdate() {
  computeReadinessClient();
  persistLocalPlatform();
  window.dispatchEvent(new CustomEvent("careerlaunch:platform-updated", { detail: getPlatformSnapshot() }));
}

export function getPlatformSnapshot() {
  return {
    ...storeState,
    matches: matchJobsClient(storeState.profile, storeState.jobs),
    readiness: storeState.readiness || computeReadinessClient()
  };
}

export async function syncPlatformFromServer() {
  hydrateLocalPlatform();
  try {
    const apiBase = await getApiBaseUrl();
    const [jobsRes, stateRes] = await Promise.all([
      fetch(`${apiBase}/api/jobs`, { cache: "no-store" }),
      fetch(`${apiBase}/api/platform/state`, { credentials: apiBase ? "include" : "same-origin", cache: "no-store" })
    ]);
    if (jobsRes.ok) {
      const j = await jobsRes.json().catch(() => null);
      if (Array.isArray(j?.jobs) && j.jobs.length) storeState.jobs = j.jobs;
    }
    if (stateRes.ok) {
      const st = await stateRes.json().catch(() => null);
      if (st?.ok) {
        storeState.profile = { ...DEFAULT_PROFILE, ...(st.profile || {}) };
        if (Array.isArray(st.savedJobs)) storeState.savedJobs = st.savedJobs;
        if (Array.isArray(st.applications)) storeState.applications = st.applications;
        if (Array.isArray(st.jobAlerts)) storeState.jobAlerts = st.jobAlerts;
        if (Array.isArray(st.atsReports)) storeState.atsReports = st.atsReports;
        if (Array.isArray(st.interviewHistory)) storeState.interviewHistory = st.interviewHistory;
        if (st.quizResult) storeState.quizResult = st.quizResult;
      }
    }
  } catch {
    // Offline/local mirror active.
  }
  emitPlatformUpdate();
  return getPlatformSnapshot();
}

export async function saveStudentProfile(nextProfile) {
  storeState.profile = { ...storeState.profile, ...nextProfile };
  emitPlatformUpdate();
  try {
    const apiBase = await getApiBaseUrl();
    const res = await fetch(`${apiBase}/api/profile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: apiBase ? "include" : "same-origin",
      body: JSON.stringify({ profile: storeState.profile })
    });
    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data?.readiness) storeState.readiness = data.readiness;
    }
  } catch {}
  return getPlatformSnapshot();
}

export async function runAtsCheckAndSave({ text, jobDescription, sourceName }) {
  let report = analyzeAtsLocal(text, jobDescription, sourceName);
  try {
    const apiBase = await getApiBaseUrl();
    const res = await fetch(`${apiBase}/api/ats/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: apiBase ? "include" : "same-origin",
      body: JSON.stringify({ text, jobDescription, sourceName })
    });
    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data?.report) report = data.report;
    }
  } catch {}
  storeState.atsReports = [report, ...storeState.atsReports].slice(0, 25);
  emitPlatformUpdate();
  return report;
}

export async function toggleSavedJob(jobId) {
  const exists = storeState.savedJobs.includes(jobId);
  storeState.savedJobs = exists ? storeState.savedJobs.filter(id => id !== jobId) : [jobId, ...storeState.savedJobs];
  emitPlatformUpdate();
  try {
    const apiBase = await getApiBaseUrl();
    await fetch(`${apiBase}/api/jobs/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: apiBase ? "include" : "same-origin",
      body: JSON.stringify({ jobId })
    });
  } catch {}
  return getPlatformSnapshot();
}

export async function trackJobApplication(job) {
  const app = {
    id: `app_${Date.now()}`,
    jobId: job.id,
    title: job.title,
    company: job.company,
    deadline: job.deadline || "",
    status: "Applied / Tracking",
    appliedAt: new Date().toISOString()
  };
  storeState.applications = [app, ...storeState.applications.filter(a => a.jobId !== job.id)];
  emitPlatformUpdate();
  try {
    const apiBase = await getApiBaseUrl();
    await fetch(`${apiBase}/api/jobs/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: apiBase ? "include" : "same-origin",
      body: JSON.stringify(app)
    });
  } catch {}
  return getPlatformSnapshot();
}

export async function createJobAlert(query, location) {
  const alert = {
    id: `alert_${Date.now()}`,
    query: query || "Fresher Software Roles",
    location: location || "India / Remote",
    createdAt: new Date().toISOString()
  };
  storeState.jobAlerts = [alert, ...storeState.jobAlerts].slice(0, 20);
  emitPlatformUpdate();
  try {
    const apiBase = await getApiBaseUrl();
    await fetch(`${apiBase}/api/jobs/alert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: apiBase ? "include" : "same-origin",
      body: JSON.stringify(alert)
    });
  } catch {}
  return getPlatformSnapshot();
}

export async function submitMockInterviewAnswer({ question, role, difficulty, answer, expectedConcepts }) {
  let feedback = evaluateAnswerLocal({ question, role, difficulty, answer, expectedConcepts });
  try {
    const apiBase = await getApiBaseUrl();
    const res = await fetch(`${apiBase}/api/interviews/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: apiBase ? "include" : "same-origin",
      body: JSON.stringify({ question, role, difficulty, answer, expectedConcepts })
    });
    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data?.feedback) feedback = data.feedback;
    }
  } catch {}
  storeState.interviewHistory = [feedback, ...storeState.interviewHistory].slice(0, 40);
  emitPlatformUpdate();
  return feedback;
}

export async function recordQuizScore(score, total) {
  storeState.quizResult = { score, total, completedAt: new Date().toISOString() };
  emitPlatformUpdate();
  try {
    const apiBase = await getApiBaseUrl();
    await fetch(`${apiBase}/api/quiz/result`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: apiBase ? "include" : "same-origin",
      body: JSON.stringify({ score, total })
    });
  } catch {}
  return getPlatformSnapshot();
}

export function addSkillToProfileAndResume(skill) {
  const clean = String(skill || "").trim();
  if (!clean) return;
  if (!storeState.profile.skills.some(s => s.toLowerCase() === clean.toLowerCase())) {
    storeState.profile.skills = [...storeState.profile.skills, clean];
  }
  saveStudentProfile(storeState.profile);
  window.dispatchEvent(new CustomEvent("careerlaunch:add-skill", { detail: { skill: clean } }));
}

hydrateLocalPlatform();
computeReadinessClient();
