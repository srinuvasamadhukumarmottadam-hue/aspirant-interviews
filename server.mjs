import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import http from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { INDIAN_VOICES, DEFAULT_INDIAN_VOICE, IndianTtsService } from "./tts-service.mjs";
import {
  DEMO_JOBS,
  readPlatformStore,
  writePlatformStore,
  analyzeAtsDocument,
  matchJobsForStudent,
  evaluateAnswerRubric,
  computeReadinessScore
} from "./career-store.mjs";

const rootDirectory = dirname(fileURLToPath(import.meta.url));
const splineBuildDirectory = resolve(rootDirectory, "node_modules/@splinetool/runtime/build");
const splineVendorExtensions = new Set([".js", ".wasm", ".png", ".bin", ".json"]);
const audioCacheDirectory = resolve(rootDirectory, "audio-cache");
const resumeStoreDirectory = resolve(rootDirectory, "resume-store");
const ttsService = new IndianTtsService(audioCacheDirectory);
const port = process.env.PORT !== undefined ? Number(process.env.PORT) : 3000;
const host = process.env.HOST || "0.0.0.0";
const publicFiles = new Set([
  "index.html",
  "style.css",
  "resume-studio.css",
  "career-platform.css",
  "script.js",
  "api-config.js",
  "auth.js",
  "hero-spline.js",
  "interview-robot.js",
  "lip-sync.js",
  "round-coach.js",
  "live-interview.js",
  "resume-data.js",
  "resume-builder.js",
  "career-store.js",
  "career-platform.js",
  "vendor/spline-runtime.js",
  "mouth-fit-check.png",
  "images/interviewer-photo.jpg",
  "images/interviewer-photo-2.jpg",
  "images/interviewer-photo-3.jpg",
  "images/interviewer-photo-4.jpg",
  "images/interviewer-photo-5.jpg",
  "images/mouth-visemes.png",
  "images/WhatsApp Image 2026-12-05 at 8.53.55 AM - Copy.jpeg",
  "videos/careerlaunch-climb.webm"
]);

const fileAliases = new Map([
  ["vendor/spline-runtime.js", "node_modules/@splinetool/runtime/build/runtime.standalone.webgl.js"]
]);

const LOCAL_ORIGIN_PATTERN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

function applySecurityHeaders(response, request = null) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Permissions-Policy", "microphone=(), camera=()");
  response.setHeader("Cache-Control", "no-store");
  const origin = request?.headers?.origin;
  if (origin && LOCAL_ORIGIN_PATTERN.test(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Access-Control-Allow-Credentials", "true");
    response.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type");
    response.setHeader("Vary", "Origin");
  }
}

function getUserResumeStorePath(username) {
  const key = createHash("sha256").update(String(username).toLowerCase(), "utf8").digest("hex").slice(0, 24);
  const storePath = resolve(resumeStoreDirectory, `${key}.json`);
  if (!storePath.startsWith(`${resumeStoreDirectory}${sep}`)) {
    throw new Error("Invalid resume store path");
  }
  return storePath;
}

async function readUserResumeStore(username) {
  const storePath = getUserResumeStorePath(username);
  try {
    const raw = await readFile(storePath, "utf8");
    const parsed = JSON.parse(raw);
    return {
      resumes: Array.isArray(parsed?.resumes) ? parsed.resumes : [],
      versions: Array.isArray(parsed?.versions) ? parsed.versions : [],
      downloads: Array.isArray(parsed?.downloads) ? parsed.downloads : []
    };
  } catch {
    return { resumes: [], versions: [], downloads: [] };
  }
}

async function writeUserResumeStore(username, store) {
  await mkdir(resumeStoreDirectory, { recursive: true });
  const storePath = getUserResumeStorePath(username);
  const safeStore = {
    resumes: Array.isArray(store.resumes) ? store.resumes.slice(0, 20) : [],
    versions: Array.isArray(store.versions) ? store.versions.slice(0, 30) : [],
    downloads: Array.isArray(store.downloads) ? store.downloads.slice(0, 40) : []
  };
  await writeFile(storePath, JSON.stringify(safeStore, null, 2), "utf8");
  return safeStore;
}

const AUTH_ACCOUNTS = [
  { username: "madhukumar@gmail.com", password: process.env.CAREERLAUNCH_EMAIL_PASSWORD || "Nani@123" },
  { username: "madhukumar", password: process.env.CAREERLAUNCH_AUTH_PASSWORD || "nani@123" }
];
const SESSION_COOKIE = "careerlaunch_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const activeSessions = new Map();

function sha256Digest(value) {
  return createHash("sha256").update(String(value), "utf8").digest();
}

function safeEqualText(actual, expected) {
  return timingSafeEqual(sha256Digest(actual), sha256Digest(expected));
}

function parseCookies(headerValue) {
  const cookies = {};
  if (!headerValue) return cookies;
  for (const part of headerValue.split(";")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function getSessionFromRequest(request) {
  const token = parseCookies(request.headers.cookie)[SESSION_COOKIE];
  if (!token) return null;
  const session = activeSessions.get(token);
  if (!session) return null;
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    activeSessions.delete(token);
    return null;
  }
  return { token, ...session };
}

async function readJsonBody(request, maxBytes = 16384) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBytes) {
      const err = new Error("Request body too large");
      err.status = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

function sendJson(response, status, payload, extraHeaders = {}, request = null) {
  applySecurityHeaders(response, request);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders
  });
  response.end(JSON.stringify(payload));
}

async function serveStaticFile(pathname, request, response, method) {
  let fileName;
  try {
    fileName = pathname === "/" ? "index.html" : decodeURIComponent(pathname.slice(1));
  } catch {
    sendJson(response, 400, { error: "Invalid file path" }, {}, request);
    return;
  }
  let filePath;
  if (publicFiles.has(fileName)) {
    const resolvedFile = fileAliases.get(fileName) || fileName;
    filePath = resolve(rootDirectory, resolvedFile);
    if (!filePath.startsWith(`${rootDirectory}${sep}`)) {
      sendJson(response, 404, { error: "Not found" }, {}, request);
      return;
    }
  } else if (fileName.startsWith("vendor/") && splineVendorExtensions.has(extname(fileName))) {
    const vendorRelPath = fileName.slice("vendor/".length);
    filePath = resolve(splineBuildDirectory, vendorRelPath);
    if (!filePath.startsWith(`${splineBuildDirectory}${sep}`)) {
      sendJson(response, 404, { error: "Not found" }, {}, request);
      return;
    }
  } else {
    sendJson(response, 404, { error: "Not found" }, {}, request);
    return;
  }

  try {
    const contents = await readFile(filePath);
    const extension = extname(fileName);
    const mimeMap = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".webm": "video/webm",
      ".mp4": "video/mp4",
      ".wasm": "application/wasm",
      ".bin": "application/octet-stream",
      ".json": "application/json; charset=utf-8"
    };
    const mimeType = mimeMap[extension] || "text/javascript; charset=utf-8";
    applySecurityHeaders(response, request);
    const rangeHeader = request.headers.range;
    if (rangeHeader && (extension === ".webm" || extension === ".mp4") && contents.length > 0) {
      const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
      if (match) {
        const start = Math.min(contents.length - 1, Number(match[1]));
        const end = match[2] ? Math.min(contents.length - 1, Number(match[2])) : contents.length - 1;
        response.writeHead(206, {
          "Content-Type": mimeType,
          "Content-Range": `bytes ${start}-${end}/${contents.length}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1
        });
        response.end(method === "HEAD" ? undefined : contents.subarray(start, end + 1));
        return;
      }
    }
    response.writeHead(200, {
      "Content-Type": mimeType,
      "Content-Length": contents.length,
      "Accept-Ranges": "bytes"
    });
    response.end(method === "HEAD" ? undefined : contents);
  } catch {
    sendJson(response, 404, { error: "Not found" }, {}, request);
  }
}

const server = http.createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    applySecurityHeaders(response, request);
    response.writeHead(204);
    response.end();
    return;
  }

  let requestUrl;
  try {
    requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  } catch {
    sendJson(response, 400, { error: "Invalid request" }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/status" && request.method === "GET") {
    sendJson(response, 200, { aiConfigured: false, status: "paused-for-student-audience", ttsReady: true }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/session" && request.method === "GET") {
    const session = getSessionFromRequest(request);
    sendJson(response, 200, {
      authenticated: Boolean(session),
      user: session ? { username: session.username } : null
    }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/login" && request.method === "POST") {
    let parsed;
    try {
      parsed = await readJsonBody(request, 8192);
    } catch (error) {
      sendJson(response, error.status || 400, { error: error.status === 413 ? error.message : "Invalid JSON payload" }, {}, request);
      return;
    }
    const username = typeof parsed.username === "string" ? parsed.username.trim().toLowerCase() : "";
    const password = typeof parsed.password === "string" ? parsed.password : "";
    if (!username || !password) {
      sendJson(response, 400, { ok: false, error: "Enter both username and password." }, {}, request);
      return;
    }
    let matchedAccount = null;
    for (const account of AUTH_ACCOUNTS) {
      const userMatches = safeEqualText(username, account.username);
      const passMatches = safeEqualText(password, account.password);
      if (userMatches && passMatches) {
        matchedAccount = account;
      }
    }
    if (!matchedAccount) {
      sendJson(response, 401, { ok: false, error: "Invalid username or password." }, {}, request);
      return;
    }
    const token = randomBytes(32).toString("hex");
    activeSessions.set(token, { username: matchedAccount.username, createdAt: Date.now() });
    const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
    sendJson(
      response,
      200,
      { ok: true, authenticated: true, user: { username: matchedAccount.username } },
      { "Set-Cookie": `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSec}` },
      request
    );
    return;
  }

  if (requestUrl.pathname === "/api/logout" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (session) {
      activeSessions.delete(session.token);
    }
    sendJson(
      response,
      200,
      { ok: true, authenticated: false, user: null },
      { "Set-Cookie": `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0` },
      request
    );
    return;
  }

  if (requestUrl.pathname === "/api/tts-voices" && request.method === "GET") {
    sendJson(response, 200, { defaultVoice: DEFAULT_INDIAN_VOICE, voices: INDIAN_VOICES }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/tts" && (request.method === "POST" || request.method === "GET")) {
    let text = requestUrl.searchParams.get("text") || "";
    let voice = requestUrl.searchParams.get("voice") || DEFAULT_INDIAN_VOICE;
    if (request.method === "POST") {
      try {
        const parsed = await readJsonBody(request, 16384);
        if (typeof parsed.text === "string") text = parsed.text;
        if (typeof parsed.voice === "string") voice = parsed.voice;
      } catch (error) {
        sendJson(response, error.status || 400, { error: error.status === 413 ? error.message : "Invalid JSON payload" }, {}, request);
        return;
      }
    }
    if (!text.trim()) {
      sendJson(response, 400, { error: "Missing text" }, {}, request);
      return;
    }
    try {
      const result = await ttsService.synthesize(text, voice);
      sendJson(response, 200, result, {}, request);
    } catch (error) {
      sendJson(response, 502, { error: error?.message || "Text-to-speech synthesis failed" }, {}, request);
    }
    return;
  }

  if (requestUrl.pathname === "/api/resumes" && request.method === "GET") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    const store = await readUserResumeStore(session.username);
    sendJson(response, 200, { ok: true, ...store }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/resumes" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed;
    try {
      parsed = await readJsonBody(request, 262144);
    } catch (error) {
      sendJson(response, error.status || 400, { ok: false, error: error.status === 413 ? error.message : "Invalid JSON payload" }, {}, request);
      return;
    }
    const incoming = parsed?.resume;
    if (!incoming || typeof incoming !== "object" || typeof incoming.id !== "string" || !incoming.id.trim()) {
      sendJson(response, 400, { ok: false, error: "Valid resume payload is required." }, {}, request);
      return;
    }
    const store = await readUserResumeStore(session.username);
    const nowIso = new Date().toISOString();
    const record = {
      id: incoming.id.trim().slice(0, 64),
      title: typeof incoming.title === "string" && incoming.title.trim() ? incoming.title.trim().slice(0, 120) : "Untitled Resume",
      template: typeof incoming.template === "string" ? incoming.template.slice(0, 40) : "fresher",
      accent: typeof incoming.accent === "string" ? incoming.accent.slice(0, 32) : "slate",
      atsScore: Number.isFinite(Number(incoming.atsScore)) ? Math.max(0, Math.min(100, Math.round(Number(incoming.atsScore)))) : 0,
      data: incoming.data && typeof incoming.data === "object" ? incoming.data : {},
      updatedAt: nowIso
    };
    const nextResumes = [record, ...store.resumes.filter(item => item.id !== record.id)];
    const nextVersions = parsed.saveVersion
      ? [
          {
            versionId: `ver_${Date.now()}`,
            resumeId: record.id,
            title: record.title,
            template: record.template,
            atsScore: record.atsScore,
            note: typeof parsed.versionNote === "string" ? parsed.versionNote.slice(0, 120) : "Manual snapshot",
            savedAt: nowIso,
            data: record.data
          },
          ...store.versions
        ]
      : store.versions;

    const saved = await writeUserResumeStore(session.username, {
      ...store,
      resumes: nextResumes,
      versions: nextVersions
    });
    sendJson(response, 200, { ok: true, resume: record, ...saved }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/resumes" && request.method === "DELETE") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    const id = requestUrl.searchParams.get("id")?.trim();
    if (!id) {
      sendJson(response, 400, { ok: false, error: "Missing resume id" }, {}, request);
      return;
    }
    const store = await readUserResumeStore(session.username);
    const saved = await writeUserResumeStore(session.username, {
      ...store,
      resumes: store.resumes.filter(item => item.id !== id)
    });
    sendJson(response, 200, { ok: true, ...saved }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/resumes/history" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed;
    try {
      parsed = await readJsonBody(request, 16384);
    } catch (error) {
      sendJson(response, error.status || 400, { ok: false, error: error.status === 413 ? error.message : "Invalid JSON payload" }, {}, request);
      return;
    }
    const store = await readUserResumeStore(session.username);
    const entry = {
      id: `dl_${Date.now()}`,
      resumeId: typeof parsed.resumeId === "string" ? parsed.resumeId.slice(0, 64) : "draft",
      title: typeof parsed.title === "string" && parsed.title.trim() ? parsed.title.trim().slice(0, 120) : "Resume PDF",
      template: typeof parsed.template === "string" ? parsed.template.slice(0, 40) : "fresher",
      format: typeof parsed.format === "string" ? parsed.format.slice(0, 24) : "PDF",
      atsScore: Number.isFinite(Number(parsed.atsScore)) ? Math.round(Number(parsed.atsScore)) : 0,
      downloadedAt: new Date().toISOString()
    };
    const saved = await writeUserResumeStore(session.username, {
      ...store,
      downloads: [entry, ...store.downloads]
    });
    sendJson(response, 200, { ok: true, ...saved }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/platform/state" && request.method === "GET") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    const [resumeStore, platformStore] = await Promise.all([
      readUserResumeStore(session.username),
      readPlatformStore(resumeStoreDirectory, session.username)
    ]);
    const readiness = computeReadinessScore({
      profile: platformStore.profile,
      resumeList: resumeStore.resumes,
      resumeAtsScore: resumeStore.resumes?.[0]?.atsScore ?? null,
      platformStore
    });
    sendJson(response, 200, { ok: true, ...platformStore, readiness }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/profile" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed;
    try {
      parsed = await readJsonBody(request, 65536);
    } catch (error) {
      sendJson(response, error.status || 400, { ok: false, error: error.status === 413 ? error.message : "Invalid JSON payload" }, {}, request);
      return;
    }
    const store = await readPlatformStore(resumeStoreDirectory, session.username);
    const saved = await writePlatformStore(resumeStoreDirectory, session.username, {
      ...store,
      profile: { ...store.profile, ...(parsed?.profile || {}) }
    });
    const resumeStore = await readUserResumeStore(session.username);
    const readiness = computeReadinessScore({
      profile: saved.profile,
      resumeList: resumeStore.resumes,
      resumeAtsScore: resumeStore.resumes?.[0]?.atsScore ?? null,
      platformStore: saved
    });
    sendJson(response, 200, { ok: true, ...saved, readiness }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/jobs" && request.method === "GET") {
    const q = (requestUrl.searchParams.get("q") || "").trim().toLowerCase();
    const category = (requestUrl.searchParams.get("category") || "All").trim();
    const location = (requestUrl.searchParams.get("location") || "").trim().toLowerCase();
    const experience = (requestUrl.searchParams.get("experience") || "All").trim();
    const workMode = (requestUrl.searchParams.get("workMode") || "All").trim().toLowerCase();
    const minLpa = Number(requestUrl.searchParams.get("minLpa") || 0) || 0;

    const filtered = DEMO_JOBS.filter(job => {
      if (category !== "All" && job.category !== category) return false;
      if (experience !== "All" && job.experienceLevel !== experience) return false;
      if (workMode !== "all" && !job.workMode.toLowerCase().includes(workMode)) return false;
      if (location && !job.location.toLowerCase().includes(location)) return false;
      if (minLpa > 0 && job.salaryMaxLpa < minLpa) return false;
      if (q) {
        const hay = `${job.title} ${job.company} ${job.category} ${job.location} ${job.requiredSkills.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    sendJson(response, 200, { ok: true, jobs: filtered, total: filtered.length, isDemoCatalog: true }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/jobs/match" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed = {};
    try {
      parsed = await readJsonBody(request, 65536);
    } catch {}
    const [resumeStore, platformStore] = await Promise.all([
      readUserResumeStore(session.username),
      readPlatformStore(resumeStoreDirectory, session.username)
    ]);
    const profile = { ...platformStore.profile, ...(parsed?.profile || {}) };
    const resumeSkills = Array.isArray(parsed?.resumeSkills)
      ? parsed.resumeSkills
      : resumeStore.resumes?.[0]?.data?.skills || [];
    const matches = matchJobsForStudent(profile, resumeSkills, DEMO_JOBS);
    sendJson(response, 200, { ok: true, matches }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/jobs/save" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed;
    try {
      parsed = await readJsonBody(request, 8192);
    } catch (error) {
      sendJson(response, error.status || 400, { ok: false, error: "Invalid payload" }, {}, request);
      return;
    }
    const jobId = typeof parsed?.jobId === "string" ? parsed.jobId : "";
    if (!jobId) {
      sendJson(response, 400, { ok: false, error: "Missing jobId" }, {}, request);
      return;
    }
    const store = await readPlatformStore(resumeStoreDirectory, session.username);
    const exists = store.savedJobs.includes(jobId);
    const savedJobs = exists ? store.savedJobs.filter(id => id !== jobId) : [jobId, ...store.savedJobs];
    const saved = await writePlatformStore(resumeStoreDirectory, session.username, { ...store, savedJobs });
    sendJson(response, 200, { ok: true, saved: !exists, savedJobs: saved.savedJobs }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/jobs/apply" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed;
    try {
      parsed = await readJsonBody(request, 16384);
    } catch {
      sendJson(response, 400, { ok: false, error: "Invalid payload" }, {}, request);
      return;
    }
    const store = await readPlatformStore(resumeStoreDirectory, session.username);
    const appEntry = {
      id: `app_${Date.now()}`,
      jobId: String(parsed?.jobId || "").slice(0, 64),
      title: String(parsed?.title || "Job Application").slice(0, 120),
      company: String(parsed?.company || "").slice(0, 100),
      deadline: String(parsed?.deadline || "").slice(0, 32),
      status: "Applied / Tracking",
      appliedAt: new Date().toISOString()
    };
    const applications = [appEntry, ...store.applications.filter(a => a.jobId !== appEntry.jobId)];
    const saved = await writePlatformStore(resumeStoreDirectory, session.username, { ...store, applications });
    sendJson(response, 200, { ok: true, applications: saved.applications }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/jobs/alert" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed;
    try {
      parsed = await readJsonBody(request, 8192);
    } catch {
      sendJson(response, 400, { ok: false, error: "Invalid payload" }, {}, request);
      return;
    }
    const store = await readPlatformStore(resumeStoreDirectory, session.username);
    const alert = {
      id: `alert_${Date.now()}`,
      query: String(parsed?.query || "Fresher Software Roles").slice(0, 100),
      location: String(parsed?.location || "India / Remote").slice(0, 64),
      createdAt: new Date().toISOString()
    };
    const saved = await writePlatformStore(resumeStoreDirectory, session.username, {
      ...store,
      jobAlerts: [alert, ...store.jobAlerts]
    });
    sendJson(response, 200, { ok: true, jobAlerts: saved.jobAlerts }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/ats/analyze" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed;
    try {
      parsed = await readJsonBody(request, 262144);
    } catch (error) {
      sendJson(response, error.status || 400, { ok: false, error: error.status === 413 ? error.message : "Invalid JSON payload" }, {}, request);
      return;
    }
    const report = analyzeAtsDocument({
      text: parsed?.text || "",
      jobDescription: parsed?.jobDescription || "",
      sourceName: String(parsed?.sourceName || "Uploaded / Draft Resume").slice(0, 120)
    });
    const store = await readPlatformStore(resumeStoreDirectory, session.username);
    const saved = await writePlatformStore(resumeStoreDirectory, session.username, {
      ...store,
      atsReports: [report, ...store.atsReports]
    });
    const resumeStore = await readUserResumeStore(session.username);
    const readiness = computeReadinessScore({
      profile: saved.profile,
      resumeList: resumeStore.resumes,
      resumeAtsScore: report.overallScore,
      platformStore: saved
    });
    sendJson(response, 200, { ok: true, report, atsReports: saved.atsReports, readiness }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/interviews/start" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed = {};
    try {
      parsed = await readJsonBody(request, 16384);
    } catch {}
    const role = String(parsed?.role || "Software Engineer (Fresher)").slice(0, 100);
    const difficulty = String(parsed?.difficulty || "Fresher").slice(0, 40);
    const job = DEMO_JOBS.find(j => j.id === parsed?.jobId) || null;
    const focusSkills = job ? [...job.requiredSkills, ...job.preferredSkills].slice(0, 4) : ["JavaScript", "SQL", "Git"];
    const questions = [
      {
        question: `Explain the core responsibilities and skills you bring to the ${job ? job.title : role} role (${difficulty} level).`,
        concepts: focusSkills
      },
      {
        question: `Describe one project where you applied ${focusSkills[0] || "your primary tech stack"} and how you verified it worked cleanly.`,
        concepts: [focusSkills[0] || "project", "testing", "result"]
      },
      {
        question: `What is the practical difference between ${focusSkills[0] || "frontend state"} and ${focusSkills[1] || "backend API validation"} in reliable apps?`,
        concepts: [focusSkills[0] || "validation", focusSkills[1] || "API", "example"]
      }
    ];
    sendJson(response, 200, { ok: true, sessionId: `ivs_${Date.now()}`, role: job ? job.title : role, difficulty, questions }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/interviews/answer" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed;
    try {
      parsed = await readJsonBody(request, 32768);
    } catch {
      sendJson(response, 400, { ok: false, error: "Invalid payload" }, {}, request);
      return;
    }
    const feedback = evaluateAnswerRubric({
      question: parsed?.question || "",
      role: parsed?.role || "Software Engineer",
      difficulty: parsed?.difficulty || "Fresher",
      answer: parsed?.answer || "",
      expectedConcepts: Array.isArray(parsed?.expectedConcepts) ? parsed.expectedConcepts : []
    });
    const store = await readPlatformStore(resumeStoreDirectory, session.username);
    const saved = await writePlatformStore(resumeStoreDirectory, session.username, {
      ...store,
      interviewHistory: [feedback, ...store.interviewHistory]
    });
    const resumeStore = await readUserResumeStore(session.username);
    const readiness = computeReadinessScore({
      profile: saved.profile,
      resumeList: resumeStore.resumes,
      resumeAtsScore: resumeStore.resumes?.[0]?.atsScore ?? null,
      platformStore: saved
    });
    sendJson(response, 200, { ok: true, feedback, interviewHistory: saved.interviewHistory, readiness }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/quiz/result" && request.method === "POST") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    let parsed;
    try {
      parsed = await readJsonBody(request, 4096);
    } catch {
      sendJson(response, 400, { ok: false, error: "Invalid payload" }, {}, request);
      return;
    }
    const score = Number(parsed?.score) || 0;
    const total = Number(parsed?.total) || 5;
    const store = await readPlatformStore(resumeStoreDirectory, session.username);
    const saved = await writePlatformStore(resumeStoreDirectory, session.username, {
      ...store,
      quizResult: { score, total, completedAt: new Date().toISOString() }
    });
    const resumeStore = await readUserResumeStore(session.username);
    const readiness = computeReadinessScore({
      profile: saved.profile,
      resumeList: resumeStore.resumes,
      resumeAtsScore: resumeStore.resumes?.[0]?.atsScore ?? null,
      platformStore: saved
    });
    sendJson(response, 200, { ok: true, readiness }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/readiness" && request.method === "GET") {
    const session = getSessionFromRequest(request);
    if (!session) {
      sendJson(response, 401, { ok: false, error: "Authentication required" }, {}, request);
      return;
    }
    const [resumeStore, platformStore] = await Promise.all([
      readUserResumeStore(session.username),
      readPlatformStore(resumeStoreDirectory, session.username)
    ]);
    const readiness = computeReadinessScore({
      profile: platformStore.profile,
      resumeList: resumeStore.resumes,
      resumeAtsScore: resumeStore.resumes?.[0]?.atsScore ?? null,
      platformStore
    });
    sendJson(response, 200, { ok: true, readiness }, {}, request);
    return;
  }

  if (requestUrl.pathname === "/api/live-token" && request.method === "POST") {
    sendJson(response, 451, {
      error: "Live AI is paused. Connect a provider whose terms allow use by this student audience."
    }, {}, request);
    return;
  }

  if (requestUrl.pathname.startsWith("/api/")) {
    sendJson(response, 404, { error: "Not found" }, {}, request);
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    sendJson(response, 405, { error: "Method not allowed" }, {}, request);
    return;
  }

  const audioMatch = /^\/audio-cache\/([a-f0-9]{24}\.mp3)$/.exec(requestUrl.pathname);
  if (audioMatch) {
    const audioPath = resolve(audioCacheDirectory, audioMatch[1]);
    if (!audioPath.startsWith(`${audioCacheDirectory}${sep}`)) {
      sendJson(response, 404, { error: "Not found" }, {}, request);
      return;
    }
    try {
      const contents = await readFile(audioPath);
      applySecurityHeaders(response, request);
      response.writeHead(200, {
        "Content-Type": "audio/mpeg",
        "Content-Length": contents.length,
        "Accept-Ranges": "bytes"
      });
      response.end(request.method === "HEAD" ? undefined : contents);
    } catch {
      sendJson(response, 404, { error: "Audio not found" }, {}, request);
    }
    return;
  }

  await serveStaticFile(requestUrl.pathname, request, response, request.method);
});

server.listen(port, host, () => {
  console.log(`CareerLaunch is available at http://${host}:${port}`);
  console.log("Live AI is paused until an age-appropriate provider is connected.");
});
