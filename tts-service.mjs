import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

export const DEFAULT_INDIAN_VOICE = "en-IN-PrabhatNeural";
export const INDIAN_VOICES = [
  { id: "en-IN-PrabhatNeural", label: "Prabhat · Indian English (Male)" },
  { id: "en-IN-NeerjaNeural", label: "Neerja · Indian English (Female)" }
];

const ALLOWED_VOICES = new Set(INDIAN_VOICES.map(voice => voice.id));
const DEFAULT_RATE = 0.94;
const MAX_TTS_TEXT_LENGTH = 1200;

export function normalizeSpeechText(text) {
  let clean = String(text || "").trim();
  if (!clean) return "";

  clean = clean
    .replace(/\[([^\]]+)\]/g, "your $1")
    .replace(/\s*·\s*/g, ", ")
    .replace(/₹\s*([0-9]+(?:\.[0-9]+)?)/g, "$1 rupees")
    .replace(/([0-9]+(?:\.[0-9]+)?)\s*%/g, "$1 percent")
    .replace(/([0-9]+(?:\.[0-9]+)?)\s*km\/h/gi, "$1 kilometers per hour")
    .replace(/O\(n\s*squared\)|O\(n\^2\)/gi, "order of n squared")
    .replace(/O\(log\s*n\)/gi, "order of log n")
    .replace(/O\(m\s*\+\s*n\)/gi, "order of m plus n")
    .replace(/O\(n\)/g, "order of n")
    .replace(/O\(1\)/g, "order of 1")
    .replace(/COUNT\(\*\)/gi, "count star")
    .replace(/\bDENSE_RANK\b/g, "dense rank")
    .replace(/\buseState\b/g, "use State")
    .replace(/\btextContent\b/g, "text Content")
    .replace(/\bIaaS\b/g, "I a a S")
    .replace(/\bSaaS\b/g, "S a a S")
    .replace(/\bPEP\s*8\b/g, "Pep 8")
    .replace(/\bC\+\+/g, "C plus plus")
    .replace(/\s+/g, " ")
    .trim();

  return clean;
}

function escapeXml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function parseWordBoundaries(metadataChunks) {
  const words = [];
  for (const chunk of metadataChunks) {
    let parsed;
    try {
      parsed = JSON.parse(chunk.toString("utf8"));
    } catch {
      continue;
    }
    const items = Array.isArray(parsed?.Metadata) ? parsed.Metadata : [];
    for (const item of items) {
      if (item?.Type !== "WordBoundary" || !item.Data) continue;
      const startMs = Math.round((Number(item.Data.Offset) || 0) / 10000);
      const durationMs = Math.round((Number(item.Data.Duration) || 0) / 10000);
      const wordText = String(item.Data.text?.Text || "").trim();
      if (!wordText) continue;
      words.push({
        text: wordText,
        startMs,
        endMs: startMs + Math.max(40, durationMs)
      });
    }
  }
  return words;
}

export class IndianTtsService {
  constructor(cacheDirectory) {
    this.cacheDirectory = resolve(cacheDirectory);
    this.inFlight = new Map();
    this.clients = new Map();
  }

  async ensureCacheDir() {
    await mkdir(this.cacheDirectory, { recursive: true });
  }

  resolveVoice(requestedVoice) {
    return ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : DEFAULT_INDIAN_VOICE;
  }

  getCacheKey(spokenText, voice) {
    return createHash("sha256")
      .update(`${voice}|${DEFAULT_RATE}|${spokenText}`)
      .digest("hex")
      .slice(0, 24);
  }

  async getOrCreateClient(voice) {
    let client = this.clients.get(voice);
    if (!client) {
      client = new MsEdgeTTS({ connectionTimeoutMs: 12000, synthesisTimeoutMs: 25000 });
      this.clients.set(voice, client);
    }
    await client.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {
      wordBoundaryEnabled: true,
      sentenceBoundaryEnabled: false
    });
    return client;
  }

  async synthesize(rawText, requestedVoice) {
    const trimmed = String(rawText || "").trim();
    if (!trimmed) throw new Error("Empty text");
    if (trimmed.length > MAX_TTS_TEXT_LENGTH) {
      throw new Error(`Text exceeds ${MAX_TTS_TEXT_LENGTH} characters`);
    }

    const voice = this.resolveVoice(requestedVoice);
    const spokenText = normalizeSpeechText(trimmed);
    const key = this.getCacheKey(spokenText, voice);
    const mp3Path = join(this.cacheDirectory, `${key}.mp3`);
    const metaPath = join(this.cacheDirectory, `${key}.json`);

    if (existsSync(mp3Path) && existsSync(metaPath)) {
      try {
        const cached = JSON.parse(await readFile(metaPath, "utf8"));
        return {
          key,
          voice,
          spokenText,
          audioUrl: `/audio-cache/${key}.mp3`,
          words: cached.words || [],
          cached: true
        };
      } catch {
        // Fall through to regenerate corrupt metadata
      }
    }

    if (this.inFlight.has(key)) {
      return this.inFlight.get(key);
    }

    const task = (async () => {
      await this.ensureCacheDir();
      let lastError;
      for (let attempt = 0; attempt < 6; attempt++) {
        const client = new MsEdgeTTS({ connectionTimeoutMs: 10000, synthesisTimeoutMs: 12000 });
        try {
          await client.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, {
            wordBoundaryEnabled: true,
            sentenceBoundaryEnabled: false
          });
          const { audioStream, metadataStream } = client.toStream(escapeXml(spokenText), {
            rate: DEFAULT_RATE
          });

          const audioChunks = [];
          const metadataChunks = [];
          await Promise.all([
            new Promise((res, rej) => {
              audioStream.on("data", chunk => audioChunks.push(chunk));
              audioStream.once("end", res);
              audioStream.once("close", res);
              audioStream.once("error", rej);
            }),
            new Promise(res => {
              if (!metadataStream) return res();
              metadataStream.on("data", chunk => metadataChunks.push(chunk));
              metadataStream.once("end", res);
              metadataStream.once("close", res);
              metadataStream.once("error", () => res());
            })
          ]);

          const audioBuffer = Buffer.concat(audioChunks);
          if (audioBuffer.length === 0) throw new Error("Received empty audio buffer");

          const words = parseWordBoundaries(metadataChunks);
          const tmpMp3 = `${mp3Path}.tmp`;
          const tmpMeta = `${metaPath}.tmp`;
          await writeFile(tmpMp3, audioBuffer);
          await writeFile(tmpMeta, JSON.stringify({ voice, spokenText, words }, null, 2));
          await rename(tmpMp3, mp3Path);
          await rename(tmpMeta, metaPath);

          return {
            key,
            voice,
            spokenText,
            audioUrl: `/audio-cache/${key}.mp3`,
            words,
            cached: false
          };
        } catch (error) {
          lastError = error;
          if (error?.cause?.code === "ENOTFOUND" || /ENOTFOUND/i.test(error?.message || "")) {
            break;
          }
          await new Promise(r => setTimeout(r, 250 * (attempt + 1)));
        } finally {
          try { client.close(); } catch {}
        }
      }
      throw lastError;
    })();

    this.inFlight.set(key, task);
    try {
      return await task;
    } finally {
      this.inFlight.delete(key);
    }
  }

  closeAll() {
    for (const client of this.clients.values()) {
      try { client.close(); } catch {}
    }
    this.clients.clear();
  }
}
