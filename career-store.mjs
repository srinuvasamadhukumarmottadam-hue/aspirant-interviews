import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, sep } from "node:path";

export const DEMO_JOBS = [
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
    eligibility: {
      degrees: ["B.Tech", "B.E.", "B.Sc CS", "BCA", "MCA"],
      minCgpa: 6.5,
      gradYears: [2024, 2025, 2026],
      note: "Final-year or recent CS/IT graduates (6.5+ CGPA)."
    },
    requiredSkills: ["HTML5", "CSS3", "JavaScript", "React", "Git"],
    preferredSkills: ["TypeScript", "REST APIs", "Responsive Design", "Accessibility"],
    description:
      "Build responsive web interfaces in React and JavaScript, collaborate with UI designers, integrate REST APIs cleanly, and follow clean accessibility and Git workflows."
  },
  {
    id: "job_swe_fresher",
    title: "Associate Software Engineer",
    company: "Kiran Cloud Systems (Demo)",
    category: "Software",
    location: "Bengaluru, India",
    workMode: "Full-time · On-site",
    experienceLevel: "Fresher",
    salaryLevel: "4.5 – 7 LPA",
    salaryLabel: "₹4.5 – 7 LPA",
    salaryMinLpa: 4.5,
    salaryMaxLpa: 7,
    source: "Sample Listing · UI Demonstration",
    verified: false,
    lastUpdated: "2026-12-22",
    deadline: "2027-01-25",
    applyUrl: "https://www.naukri.com/",
    eligibility: {
      degrees: ["B.Tech", "B.E.", "MCA", "M.Tech"],
      minCgpa: 7.0,
      gradYears: [2025, 2026],
      note: "B.Tech / M.Tech / MCA 2025–2026 batch with minimum 7.0 CGPA."
    },
    requiredSkills: ["Java", "Data Structures", "SQL", "OOP", "Git"],
    preferredSkills: ["Node.js", "REST APIs", "PostgreSQL", "Unit Testing"],
    description:
      "Write reliable backend services in Java or Node.js, model relational database schemas in SQL/PostgreSQL, and debug core API integrations."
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
    eligibility: {
      degrees: ["B.Tech", "B.E.", "BCA", "B.Sc", "MCA"],
      minCgpa: 0,
      gradYears: [2025, 2026, 2027],
      note: "Open to pre-final & final-year students across India."
    },
    requiredSkills: ["HTML5", "CSS3", "JavaScript", "Node.js", "SQL"],
    preferredSkills: ["React", "Git", "REST APIs"],
    description:
      "6-month paid remote internship contributing to student dashboard modules, form validation, and Node/SQL REST endpoints."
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
    eligibility: {
      degrees: ["B.Tech", "B.E.", "MCA"],
      minCgpa: 7.5,
      gradYears: [2024, 2025, 2026],
      note: "Requires B.Tech / B.E. / MCA with 7.5+ CGPA."
    },
    requiredSkills: ["Java", "Spring Boot", "SQL", "PostgreSQL", "REST APIs"],
    preferredSkills: ["Docker", "Redis", "Microservices", "Unit Testing"],
    description:
      "Design secure payment microservice APIs in Java & Spring Boot with PostgreSQL transactions and automated unit tests."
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
    eligibility: {
      degrees: ["B.Tech", "B.E.", "B.Sc CS", "MCA"],
      minCgpa: 6.0,
      gradYears: [2024, 2025, 2026],
      note: "Computer Science or IT degree with 6.0+ CGPA."
    },
    requiredSkills: ["Python", "SQL", "REST APIs", "Git"],
    preferredSkills: ["Linux", "Docker", "Pandas", "Unit Testing"],
    description:
      "Build backend automation scripts, clean REST integrations, and SQL data pipelines using Python."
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
    eligibility: {
      degrees: ["B.Tech", "B.E.", "B.Sc", "BCA", "MCA", "MBA"],
      minCgpa: 6.5,
      gradYears: [2024, 2025, 2026],
      note: "Strong quantitative degree with SQL & Python reporting projects."
    },
    requiredSkills: ["SQL", "Python", "Excel", "Data Visualization"],
    preferredSkills: ["Pandas", "Power BI", "PostgreSQL", "Statistics"],
    description:
      "Transform raw product and campus metrics into executive dashboards using SQL queries, Python notebooks, and BI charts."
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
    eligibility: {
      degrees: ["B.Des", "B.Tech", "BCA", "B.Sc"],
      minCgpa: 0,
      gradYears: [2024, 2025, 2026],
      note: "Portfolio of 2+ clean web/mobile case studies required."
    },
    requiredSkills: ["Figma", "Wireframing", "Prototyping", "Responsive Design"],
    preferredSkills: ["Design Systems", "HTML5", "CSS3", "Accessibility"],
    description:
      "Create user flows, interactive Figma prototypes, and responsive UI component libraries for SaaS web tools."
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
    eligibility: {
      degrees: ["B.Tech", "B.E.", "BCA", "MCA", "B.Sc CS"],
      minCgpa: 6.0,
      gradYears: [2024, 2025, 2026],
      note: "Graduates with foundational programming & SQL testing skills."
    },
    requiredSkills: ["Java", "SQL", "Unit Testing", "Git", "REST APIs"],
    preferredSkills: ["JavaScript", "Linux", "Debugging"],
    description:
      "Write structured test plans, automate regression test suites, validate REST payloads, and verify UI fixes before release."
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
    eligibility: {
      degrees: ["B.Tech", "B.E.", "MCA", "BCA"],
      minCgpa: 6.5,
      gradYears: [2025, 2026],
      note: "2025/2026 graduates with deployed full-stack projects."
    },
    requiredSkills: ["JavaScript", "React", "Node.js", "SQL", "REST APIs", "Git"],
    preferredSkills: ["PostgreSQL", "TypeScript", "Authentication"],
    description:
      "Own end-to-end delivery of customer-facing React views, Node.js APIs, authentication, and PostgreSQL queries."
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
    eligibility: {
      degrees: ["B.Tech", "B.E.", "B.Sc", "MCA", "M.Sc"],
      minCgpa: 7.0,
      gradYears: [2025, 2026, 2027],
      note: "Pre-final or final-year student with Python & SQL project."
    },
    requiredSkills: ["Python", "SQL", "Pandas", "Statistics"],
    preferredSkills: ["NumPy", "Data Visualization", "Git"],
    description:
      "Clean datasets, run exploratory statistical analysis, and collaborate on dashboard metrics for education analytics."
  }
];

const DEFAULT_PROFILE = {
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

const ACTION_VERBS = [
  "architected", "automated", "built", "collaborated", "created", "delivered",
  "designed", "developed", "engineered", "enhanced", "executed", "implemented",
  "improved", "integrated", "launched", "led", "maintained", "optimized",
  "reduced", "refactored", "resolved", "scaled", "shipped", "streamlined", "tested"
];

const KNOWN_KEYWORDS = [
  "HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Node.js", "Express",
  "Java", "Spring Boot", "Python", "SQL", "PostgreSQL", "MongoDB", "Git",
  "REST APIs", "Docker", "Linux", "Data Structures", "OOP", "Unit Testing",
  "Responsive Design", "Accessibility", "Figma", "Pandas", "Statistics",
  "Authentication", "CI/CD", "Debugging", "Redis", "Microservices"
];

function getPlatformStorePath(baseDir, username) {
  const key = createHash("sha256").update(String(username).toLowerCase(), "utf8").digest("hex").slice(0, 24);
  const target = resolve(baseDir, `${key}.platform.json`);
  if (!target.startsWith(`${baseDir}${sep}`)) {
    throw new Error("Invalid platform store path");
  }
  return target;
}

export async function readPlatformStore(baseDir, username) {
  const storePath = getPlatformStorePath(baseDir, username);
  try {
    const raw = await readFile(storePath, "utf8");
    const parsed = JSON.parse(raw);
    return {
      profile: { ...DEFAULT_PROFILE, ...(parsed?.profile || {}) },
      savedJobs: Array.isArray(parsed?.savedJobs) ? parsed.savedJobs : [],
      applications: Array.isArray(parsed?.applications) ? parsed.applications : [],
      jobAlerts: Array.isArray(parsed?.jobAlerts) ? parsed.jobAlerts : [],
      atsReports: Array.isArray(parsed?.atsReports) ? parsed.atsReports : [],
      interviewHistory: Array.isArray(parsed?.interviewHistory) ? parsed.interviewHistory : [],
      quizResult: parsed?.quizResult || null
    };
  } catch {
    return {
      profile: { ...DEFAULT_PROFILE },
      savedJobs: [],
      applications: [],
      jobAlerts: [],
      atsReports: [],
      interviewHistory: [],
      quizResult: null
    };
  }
}

export async function writePlatformStore(baseDir, username, store) {
  await mkdir(baseDir, { recursive: true });
  const storePath = getPlatformStorePath(baseDir, username);
  const cleanStore = {
    profile: { ...DEFAULT_PROFILE, ...(store?.profile || {}) },
    savedJobs: Array.isArray(store?.savedJobs) ? store.savedJobs.slice(0, 50) : [],
    applications: Array.isArray(store?.applications) ? store.applications.slice(0, 50) : [],
    jobAlerts: Array.isArray(store?.jobAlerts) ? store.jobAlerts.slice(0, 20) : [],
    atsReports: Array.isArray(store?.atsReports) ? store.atsReports.slice(0, 25) : [],
    interviewHistory: Array.isArray(store?.interviewHistory) ? store.interviewHistory.slice(0, 40) : [],
    quizResult: store?.quizResult || null
  };
  await writeFile(storePath, JSON.stringify(cleanStore, null, 2), "utf8");
  return cleanStore;
}

export function analyzeAtsDocument({ text = "", jobDescription = "", sourceName = "Active Resume" }) {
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

  const resumeKeywordsFound = KNOWN_KEYWORDS.filter(kw => lower.includes(kw.toLowerCase()));
  const jdTargetKeywords = jdLower.trim()
    ? KNOWN_KEYWORDS.filter(kw => jdLower.includes(kw.toLowerCase()))
    : ["HTML5", "CSS3", "JavaScript", "React", "Node.js", "Java", "SQL", "Git", "REST APIs", "Data Structures"];

  const matchedKeywords = jdTargetKeywords.filter(kw => lower.includes(kw.toLowerCase()));
  const missingKeywords = jdTargetKeywords.filter(kw => !lower.includes(kw.toLowerCase()));

  const jdMatchScore = jdTargetKeywords.length
    ? Math.round((matchedKeywords.length / jdTargetKeywords.length) * 100)
    : 65;

  const skillsCoverageScore = Math.min(100, Math.round((resumeKeywordsFound.length / 10) * 100));

  const verbHits = ACTION_VERBS.filter(v => new RegExp(`\\b${v}\\b`, "i").test(cleanText)).length;
  const metricHits = (cleanText.match(/\d+%|\d+\+|\b\d+\s*(users|ms|apis|hours|projects|clients|queries)\b/gi) || []).length;
  const relevantKeywordScore = Math.min(100, Math.round(verbHits * 11 + metricHits * 14 + resumeKeywordsFound.length * 4));

  const overallEstimate = Math.round(
    relevantKeywordScore * 0.3 +
    skillsCoverageScore * 0.25 +
    formattingScore * 0.25 +
    jdMatchScore * 0.2
  );

  const suggestions = [];
  sections.filter(s => !s.found).forEach(s => suggestions.push(`Add a clear "${s.name}" section heading.`));
  if (metricHits < 2) suggestions.push("Include measurable outcomes (e.g., percentage faster load, error reduction, or user count).");
  if (verbHits < 3) suggestions.push("Start project bullets with strong action verbs such as Built, Engineered, Designed, or Optimized.");
  if (missingKeywords.length) {
    suggestions.push(`Missing role keywords: ${missingKeywords.slice(0, 5).join(", ")} (add only skills you genuinely know).`);
  }
  if (cleanText.length < 250) {
    suggestions.push("Extracted text is quite brief — verify your file is not an image-only scanned PDF.");
  }

  return {
    id: `ats_${Date.now()}`,
    analyzedAt: new Date().toISOString(),
    sourceName,
    isEstimate: true,
    notice: "Transparent compatibility estimate calculated from keywords and structure — not a prediction from an employer's ATS.",
    overallScore: Math.max(0, Math.min(100, overallEstimate)),
    metrics: {
      relevantKeywords: relevantKeywordScore,
      skillsCoverage: skillsCoverageScore,
      formatting: formattingScore,
      jobDescriptionMatch: jdMatchScore
    },
    sections,
    matchedKeywords,
    missingKeywords,
    suggestions,
    wordCount: cleanText.split(/\s+/).filter(Boolean).length
  };
}

export function matchJobsForStudent(profile = {}, resumeSkills = [], jobs = DEMO_JOBS) {
  const combinedSkills = [...new Set([
    ...(Array.isArray(profile.skills) ? profile.skills : []),
    ...(Array.isArray(resumeSkills) ? resumeSkills : [])
  ].filter(Boolean))];
  const ownedLower = new Set(combinedSkills.map(s => s.toLowerCase()));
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

    // Strictly separate mandatory eligibility requirements from skill compatibility
    const eligibilityIssues = [];
    if (job.eligibility?.minCgpa && studentCgpa > 0 && studentCgpa < job.eligibility.minCgpa) {
      eligibilityIssues.push(`Requires minimum ${job.eligibility.minCgpa} CGPA (your profile: ${studentCgpa})`);
    } else if (job.eligibility?.minCgpa && !studentCgpa) {
      eligibilityIssues.push(`Check CGPA requirement (${job.eligibility.minCgpa}+)`);
    }

    if (Array.isArray(job.eligibility?.degrees) && studentDegree) {
      const degOk = job.eligibility.degrees.some(d => studentDegree.includes(d.toLowerCase()) || d.toLowerCase().includes(studentDegree));
      if (!degOk) {
        eligibilityIssues.push(`Degree eligibility requires: ${job.eligibility.degrees.join(" / ")}`);
      }
    }

    if (Array.isArray(job.eligibility?.gradYears) && studentGradYear) {
      if (!job.eligibility.gradYears.includes(studentGradYear)) {
        eligibilityIssues.push(`Eligible graduation batches: ${job.eligibility.gradYears.join(", ")}`);
      }
    }

    const eligible = eligibilityIssues.length === 0;
    return {
      ...job,
      isIllustrativeMatch: true,
      skillMatchPercent,
      matchedSkills: [...matchedRequired, ...matchedPreferred],
      missingSkills: missingRequired,
      eligible,
      eligibilityIssues
    };
  }).sort((a, b) => {
    if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
    return b.skillMatchPercent - a.skillMatchPercent;
  });
}

export function evaluateAnswerRubric({ question = "", role = "Software Engineer", difficulty = "Fresher", answer = "", expectedConcepts = [] }) {
  const clean = String(answer || "").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lower = clean.toLowerCase();

  const conceptHits = (expectedConcepts || []).filter(c => lower.includes(String(c).toLowerCase()));
  const conceptRatio = expectedConcepts.length ? conceptHits.length / expectedConcepts.length : Math.min(1, wordCount / 30);

  const hasStructure = /\b(first|second|then|finally|for example|such as|because|therefore|result|using)\b/i.test(clean);
  const hasConcreteExample = /\b(project|built|created|implemented|api|database|component|function|query|test)\b/i.test(clean);
  const hasMetricOrOutcome = /\d+%|\b(faster|reliable|clean|error|prevent|reduced|improved)\b/i.test(clean);

  const technicalAccuracy = Math.min(100, Math.round(40 + conceptRatio * 45 + (hasConcreteExample ? 15 : 0)));
  const clarity = Math.min(100, Math.round((wordCount >= 18 && wordCount <= 160 ? 68 : wordCount >= 8 ? 50 : 25) + (hasStructure ? 32 : 8)));
  const completeness = Math.min(100, Math.round(Math.min(60, wordCount * 1.4) + conceptRatio * 25 + (hasMetricOrOutcome ? 15 : 0)));
  const communicationQuality = Math.min(100, Math.round(45 + (hasStructure ? 25 : 0) + (hasConcreteExample ? 20 : 0) + (clean.endsWith(".") ? 10 : 0)));

  const overallScore = wordCount < 4
    ? 20
    : Math.round((technicalAccuracy * 0.35 + clarity * 0.25 + completeness * 0.25 + communicationQuality * 0.15));

  const tips = [];
  if (wordCount < 20) tips.push("Expand your answer to 3–5 clear sentences explaining the concept and one real example.");
  if (!hasConcreteExample) tips.push("Connect your explanation to a project or practical coding scenario from your resume.");
  if (!hasStructure) tips.push("Use step-by-step markers (First -> Then -> Example -> Result) so interviewers follow easily.");
  if (expectedConcepts.length && conceptHits.length < expectedConcepts.length) {
    const missing = expectedConcepts.filter(c => !conceptHits.includes(c));
    tips.push(`Mention key concepts directly: ${missing.join(", ")}.`);
  }
  if (!tips.length) tips.push("Strong structured explanation! Next try delivering it aloud in under 45 seconds.");

  const followUp = conceptHits[0]
    ? `Good mention of ${conceptHits[0]} — how would you handle an edge case or failure scenario with it in a real ${role} project?`
    : `Can you share a specific example from one of your projects showing this in practice?`;

  return {
    id: `iv_${Date.now()}`,
    evaluatedAt: new Date().toISOString(),
    role,
    difficulty,
    question,
    answerPreview: clean.slice(0, 260),
    wordCount,
    overallScore,
    rubric: {
      technicalAccuracy,
      clarity,
      completeness,
      communicationQuality
    },
    matchedConcepts: conceptHits,
    tips,
    followUp,
    note: "Rule-based feedback on your submitted answer text only (does not evaluate emotion or personality)."
  };
}

export function computeReadinessScore({ profile = {}, resumeList = [], resumeAtsScore = null, platformStore = {} }) {
  const activeResume = resumeList[0] || null;
  const resumeQualityRaw = activeResume ? computeResumeQualityFromData(activeResume) : null;
  const latestAts = platformStore?.atsReports?.[0]?.overallScore ?? resumeAtsScore;
  const skillsCount = new Set([...(profile.skills || []), ...(activeResume?.data?.skills || [])]).size;
  const technicalSkillsScore = skillsCount > 0 ? Math.min(100, Math.round((skillsCount / 10) * 100)) : null;

  const interviewRuns = platformStore?.interviewHistory || [];
  const interviewScore = interviewRuns.length
    ? Math.round(interviewRuns.slice(0, 5).reduce((sum, item) => sum + (item.overallScore || 0), 0) / Math.min(5, interviewRuns.length))
    : null;

  const matches = matchJobsForStudent(profile, activeResume?.data?.skills || [], DEMO_JOBS);
  const eligibleMatches = matches.filter(m => m.eligible);
  const jobMatchScore = (skillsCount > 0 && eligibleMatches.length)
    ? Math.round(eligibleMatches.slice(0, 3).reduce((s, m) => s + m.skillMatchPercent, 0) / Math.min(3, eligibleMatches.length))
    : null;

  const quizScore = platformStore?.quizResult && platformStore.quizResult.total > 0
    ? Math.round((platformStore.quizResult.score / platformStore.quizResult.total) * 100)
    : null;

  const categories = [
    { key: "resumeQuality", label: "Resume Quality", weight: 20, score: resumeQualityRaw, actionLabel: "Open Resume Studio", actionTab: "resume" },
    { key: "atsCompatibility", label: "ATS Compatibility", weight: 15, score: latestAts, actionLabel: "Run ATS Check", actionTab: "ats-checker" },
    { key: "technicalSkills", label: "Technical Skills", weight: 20, score: technicalSkillsScore, actionLabel: "Update Skills", actionTab: "profile" },
    { key: "interviewPerformance", label: "Interview Performance", weight: 20, score: interviewScore, actionLabel: "Practice Mock Interview", actionTab: "interviews" },
    { key: "jobMatch", label: "Job Eligibility & Match", weight: 15, score: jobMatchScore, actionLabel: "View Job Matches", actionTab: "job-match" },
    { key: "aptitudeComm", label: "Aptitude & Communication", weight: 10, score: quizScore, actionLabel: "Take 5-Question Quiz", actionHref: "#practice" }
  ];

  let assessedWeight = 0;
  let weightedSum = 0;
  for (const cat of categories) {
    if (cat.score !== null && cat.score !== undefined) {
      assessedWeight += cat.weight;
      weightedSum += cat.score * cat.weight;
    }
  }

  const overallScore = assessedWeight > 0 ? Math.round(weightedSum / assessedWeight) : null;
  const assessedCount = categories.filter(c => c.score !== null).length;
  const nextTarget = overallScore === null ? 75 : Math.min(95, Math.max(75, Math.ceil((overallScore + 8) / 5) * 5));

  const recommendations = buildCareerIntelligenceAdvice(categories, matches[0]);

  return {
    overallScore,
    assessedWeight,
    assessedCount,
    totalCategories: categories.length,
    nextTarget,
    categories,
    recommendations,
    isEstimate: true,
    note: "Guidance metric based only on your assessed modules. Unassessed categories stay marked 'Not assessed yet'."
  };
}

function computeResumeQualityFromData(resume) {
  if (!resume?.data) return null;
  const d = resume.data;
  const hasAnyInput = Boolean(d.personal?.fullName?.trim() || d.summary?.trim() || d.skills?.length || d.projects?.some(p => p.title?.trim()));
  if (!hasAnyInput) return null;
  let score = 0;
  if (d.personal?.fullName?.trim() && d.personal?.email?.includes("@")) score += 20;
  if ((d.summary || "").trim().split(/\s+/).length >= 18) score += 20;
  if (Array.isArray(d.education) && d.education.some(e => e.degree?.trim())) score += 15;
  if (Array.isArray(d.skills) && d.skills.length >= 6) score += 20;
  if (Array.isArray(d.projects) && d.projects.filter(p => p.title?.trim()).length >= 2) score += 25;
  else if (Array.isArray(d.projects) && d.projects.some(p => p.title?.trim())) score += 15;
  return Math.min(100, score);
}

function buildCareerIntelligenceAdvice(categories, topMatch) {
  const actions = [];
  for (const cat of categories) {
    if (cat.score === null) {
      actions.push({
        priority: "Next Assessment",
        title: `Complete ${cat.label}`,
        reason: `${cat.label} is not assessed yet (${cat.weight}% weight).`,
        actionLabel: cat.actionLabel,
        actionTab: cat.actionTab || null,
        actionHref: cat.actionHref || null
      });
    } else if (cat.score < 75) {
      actions.push({
        priority: "Improve",
        title: `Boost ${cat.label} (${cat.score}%)`,
        reason: `Raising ${cat.label} above 80% is one of your highest-leverage readiness wins.`,
        actionLabel: cat.actionLabel,
        actionTab: cat.actionTab || null,
        actionHref: cat.actionHref || null
      });
    }
  }
  if (topMatch && topMatch.missingSkills?.length) {
    actions.unshift({
      priority: "Recommended",
      title: `Learn missing skills for ${topMatch.title}`,
      reason: `You match ${topMatch.skillMatchPercent}% today. Missing: ${topMatch.missingSkills.slice(0, 3).join(", ")}.`,
      actionLabel: "View Smart Match",
      actionTab: "job-match"
    });
  }
  if (!actions.length) {
    actions.push({
      priority: "Ready",
      title: "All 6 readiness modules look strong",
      reason: "Keep tailoring your resume to top matching job descriptions and running timed voice mocks.",
      actionLabel: "Explore Fresh Jobs",
      actionTab: "jobs"
    });
  }
  return actions.slice(0, 4);
}
