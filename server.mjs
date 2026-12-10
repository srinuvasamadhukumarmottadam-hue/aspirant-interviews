import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { INDIAN_VOICES, DEFAULT_INDIAN_VOICE, IndianTtsService } from "./tts-service.mjs";

const rootDirectory = dirname(fileURLToPath(import.meta.url));
const splineBuildDirectory = resolve(rootDirectory, "node_modules/@splinetool/runtime/build");
const splineVendorExtensions = new Set([".js", ".wasm", ".png", ".bin", ".json"]);
const audioCacheDirectory = resolve(rootDirectory, "audio-cache");
const ttsService = new IndianTtsService(audioCacheDirectory);
const port = process.env.PORT !== undefined ? Number(process.env.PORT) : 3000;
const host = process.env.HOST || "0.0.0.0";
const publicFiles = new Set([
  "index.html",
  "style.css",
  "script.js",
  "api-config.js",
  "auth.js",
  "hero-spline.js",
  "interview-robot.js",
  "lip-sync.js",
  "round-coach.js",
  "live-interview.js",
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
    response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type");
    response.setHeader("Vary", "Origin");
  }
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
