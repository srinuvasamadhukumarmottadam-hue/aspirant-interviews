const VIS_KEYS = ["slight", "teeth", "open", "wideOpen", "round", "wide"];

const VISEME_POSES = {
  rest:     { atlasIdx: -1, upperLift: 0.0,  open: 0.0,  jawDrop: 0.0, widthScale: 1.00, cavityWidth: 0.85, cornerY: 0.0,  roundness: 1.25 },
  closed:   { atlasIdx: -1, upperLift: -0.6, open: -0.8, jawDrop: -0.6, widthScale: 0.97, cavityWidth: 0.84, cornerY: 0.6,  roundness: 1.25 },
  slight:   { atlasIdx: 0,  upperLift: 1.3,  open: 5.2,  jawDrop: 1.8, widthScale: 1.00, cavityWidth: 0.78, cornerY: 0.0,  roundness: 1.25 },
  teeth:    { atlasIdx: 1,  upperLift: 1.6,  open: 6.2,  jawDrop: 1.8, widthScale: 1.02, cavityWidth: 0.84, cornerY: -0.6, roundness: 1.15 },
  open:     { atlasIdx: 2,  upperLift: 2.5,  open: 10.0, jawDrop: 3.6, widthScale: 0.98, cavityWidth: 0.82, cornerY: 0.5,  roundness: 1.25 },
  wideOpen: { atlasIdx: 3,  upperLift: 3.4,  open: 13.5, jawDrop: 5.5, widthScale: 0.95, cavityWidth: 0.75, cornerY: 1.8,  roundness: 1.35 },
  round:    { atlasIdx: 4,  upperLift: 1.0,  open: 8.5,  jawDrop: 2.8, widthScale: 0.82, cavityWidth: 0.42, cornerY: 1.4,  roundness: 1.45 },
  wide:     { atlasIdx: 5,  upperLift: 2.2,  open: 8.5,  jawDrop: 2.4, widthScale: 1.06, cavityWidth: 0.90, cornerY: -2.2, roundness: 1.05 }
};

const VISEME_POSES_SMILING = {
  rest:     { atlasIdx: -1, upperLift: 0.0,  open: 0.0,  jawDrop: 0.0,  widthScale: 1.00, cavityWidth: 0.96, cornerY: 0.0,  roundness: 1.10 },
  closed:   { atlasIdx: -1, upperLift: 0.0,  open: -6.0, jawDrop: -2.2, widthScale: 0.96, cavityWidth: 1.08, cornerY: 0.8,  roundness: 0.72 },
  slight:   { atlasIdx: 0,  upperLift: 0.3,  open: 2.6,  jawDrop: 1.0,  widthScale: 1.00, cavityWidth: 0.92, cornerY: 0.0,  roundness: 1.10 },
  teeth:    { atlasIdx: 1,  upperLift: 0.4,  open: 2.0,  jawDrop: 0.8,  widthScale: 1.02, cavityWidth: 0.96, cornerY: -0.3, roundness: 1.05 },
  open:     { atlasIdx: 2,  upperLift: 0.6,  open: 5.4,  jawDrop: 2.2,  widthScale: 0.97, cavityWidth: 0.90, cornerY: 0.4,  roundness: 1.15 },
  wideOpen: { atlasIdx: 3,  upperLift: 1.0,  open: 7.4,  jawDrop: 3.0,  widthScale: 0.95, cavityWidth: 0.86, cornerY: 0.8,  roundness: 1.20 },
  round:    { atlasIdx: 4,  upperLift: -2.4, open: 4.8,  jawDrop: 1.8,  widthScale: 0.88, cavityWidth: 0.60, cornerY: 0.8,  roundness: 1.35 },
  wide:     { atlasIdx: 5,  upperLift: 0.4,  open: 2.8,  jawDrop: 1.0,  widthScale: 1.05, cavityWidth: 1.00, cornerY: -0.6, roundness: 1.02 }
};

function scalePoses(poses, factor) {
  const scaled = {};
  for (const [k, p] of Object.entries(poses)) {
    scaled[k] = {
      ...p,
      upperLift: p.upperLift * factor,
      open: p.open * factor,
      jawDrop: p.jawDrop * factor,
      cornerY: p.cornerY * factor
    };
  }
  return scaled;
}

export const INTERVIEWER_PROFILES = {
  interviewer1: {
    photoUrl: "./images/interviewer-photo.jpg",
    mx: 277,
    my: 305,
    halfW: 43,
    yMin: 260,
    yMax: 408,
    xMin: 192,
    xMax: 362,
    topAnchor: 273,
    botAnchor: 393,
    lowerLipThickness: 16,
    hZone: 83,
    jawHZone: 91,
    slitSlope: 0,
    slitArch: 0.75,
    slitCurve: 0.9,
    rimSampleOffset: 2.8,
    creasePushScale: 2.1,
    isSmilingRest: false,
    poses: VISEME_POSES
  },
  interviewer2: {
    photoUrl: "./images/interviewer-photo-2.jpg",
    mx: 270,
    my: 417,
    halfW: 32,
    yMin: 388,
    yMax: 482,
    xMin: 198,
    xMax: 342,
    topAnchor: 396,
    botAnchor: 472,
    lowerLipThickness: 11,
    hZone: 58,
    jawHZone: 66,
    slitSlope: 0,
    slitArch: 4.4,
    slitCurve: 0.2,
    rimSampleOffset: 2.2,
    creasePushScale: 1.6,
    isSmilingRest: false,
    poses: scalePoses(VISEME_POSES, 0.76)
  },
  interviewer3: {
    photoUrl: "./images/interviewer-photo-3.jpg",
    mx: 284,
    my: 207.25,
    halfW: 25,
    yMin: 184,
    yMax: 266,
    xMin: 242,
    xMax: 320,
    topAnchor: 189,
    botAnchor: 260,
    lowerLipThickness: 9.5,
    hZone: 34,
    jawHZone: 35,
    slitSlope: -1.75,
    slitArch: 4.75,
    slitCurve: 0.0,
    rimSampleOffset: 2.4,
    creasePushScale: 0.0,
    isSmilingRest: true,
    poses: VISEME_POSES_SMILING
  },
  interviewer4: {
    photoUrl: "./images/interviewer-photo-4.jpg",
    mx: 300,
    my: 167.3,
    halfW: 24,
    yMin: 148,
    yMax: 218,
    xMin: 254,
    xMax: 345,
    topAnchor: 152,
    botAnchor: 213,
    lowerLipThickness: 8,
    hZone: 34,
    jawHZone: 38,
    slitSlope: 2.0,
    slitArch: 0.7,
    slitCurve: 0.0,
    rimSampleOffset: 1.2,
    creasePushScale: 0.9,
    isSmilingRest: false,
    poses: scalePoses(VISEME_POSES, 0.52)
  },
  interviewer5: {
    photoUrl: "./images/interviewer-photo-5.jpg",
    mx: 249,
    my: 225.0,
    halfW: 25,
    yMin: 202,
    yMax: 268,
    xMin: 192,
    xMax: 306,
    topAnchor: 208,
    botAnchor: 263,
    lowerLipThickness: 11,
    hZone: 42,
    jawHZone: 44,
    slitSlope: -2.0,
    slitArch: 1.2,
    slitCurve: 0.0,
    rimSampleOffset: 2.2,
    creasePushScale: 0.0,
    isSmilingRest: true,
    poses: VISEME_POSES_SMILING
  }
};

function smoothstep(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Convert an English word into weighted phoneme visemes matching ref_video.mp4 mouth shapes.
 */
export function wordToVisemes(word) {
  const clean = String(word || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!clean) return [{ viseme: "slight", weight: 1 }];

  const digitWords = {
    "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
    "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine"
  };
  let text = clean.replace(/[0-9]/g, ch => digitWords[ch] || "");
  if (!text) return [{ viseme: "slight", weight: 1 }];

  if (text.length > 3 && text.endsWith("e") && !/[aeiou]e$/.test(text)) {
    text = text.slice(0, -1);
  }

  const seq = [];
  let i = 0;
  while (i < text.length) {
    const two = text.slice(i, i + 2);
    let viseme = "slight";
    let weight = 1.0;
    let step = 1;

    if (two === "th" || two === "ph") {
      viseme = "teeth"; weight = 1.0; step = 2;
    } else if (two === "sh" || two === "ch" || two === "ee" || two === "ea" || two === "ey" || two === "ie") {
      viseme = "wide"; weight = two === "ee" || two === "ea" ? 1.5 : 1.1; step = 2;
    } else if (two === "oo" || two === "ou" || two === "ow" || two === "qu" || two === "au" || two === "aw") {
      viseme = two === "aw" || two === "au" ? "wideOpen" : "round";
      weight = 1.5; step = 2;
    } else if (two === "ai" || two === "ay") {
      viseme = "open"; weight = 1.5; step = 2;
    } else if (two === "ng" || two === "ck") {
      viseme = "slight"; weight = 0.9; step = 2;
    } else {
      const ch = text[i];
      if (ch === "b" || ch === "m" || ch === "p") {
        viseme = "closed"; weight = 0.8;
      } else if (ch === "f" || ch === "v") {
        viseme = "teeth"; weight = 0.95;
      } else if (ch === "o" || ch === "u" || ch === "w" || ch === "q" || ch === "r") {
        viseme = "round"; weight = ch === "o" || ch === "u" ? 1.45 : 0.95;
      } else if (ch === "a") {
        viseme = "wideOpen"; weight = 1.55;
      } else if (ch === "e") {
        viseme = "open"; weight = 1.35;
      } else if (ch === "i" || ch === "y" || ch === "s" || ch === "z" || ch === "j" || ch === "x") {
        viseme = "wide"; weight = ch === "i" || ch === "y" ? 1.3 : 1.0;
      } else {
        viseme = "slight"; weight = 0.9;
      }
    }

    const prev = seq[seq.length - 1];
    if (prev && prev.viseme === viseme) {
      prev.weight += weight * 0.55;
    } else {
      seq.push({ viseme, weight });
    }
    i += step;
  }

  return seq.length ? seq : [{ viseme: "slight", weight: 1 }];
}

/**
 * Expand timed word boundaries [{ text, startMs, endMs }] into a dense viseme cue timeline.
 */
export function buildVisemeTimeline(words) {
  const cues = [];
  if (!Array.isArray(words) || words.length === 0) return cues;

  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    const word = words[wIdx];
    const startMs = Math.max(0, Number(word.startMs) || 0);
    const endMs = Math.max(startMs + 60, Number(word.endMs) || startMs + 200);
    const visemes = wordToVisemes(word.text);
    const totalWeight = visemes.reduce((sum, item) => sum + item.weight, 0) || 1;
    const dur = endMs - startMs;

    let cursor = startMs;
    for (const item of visemes) {
      const slice = (item.weight / totalWeight) * dur;
      cues.push({
        startMs: cursor,
        endMs: cursor + slice,
        viseme: item.viseme
      });
      cursor += slice;
    }
  }
  return cues;
}

/**
 * Photorealistic Canvas lip-sync + subtle head-motion renderer supporting multiple interviewer portraits.
 */
export class InterviewerLipSync {
  constructor(canvas, initialProfile = "interviewer1", atlasUrl = "./images/mouth-visemes.png") {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { willReadFrequently: true });
    this.atlasUrl = atlasUrl;

    this.width = 559;
    this.height = 704;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    this.cellW = 180;
    this.cellH = 80;
    this.visemePixels = [];
    this.profileCache = new Map();
    this.ready = false;

    this.activeProfileKey = INTERVIEWER_PROFILES[initialProfile] ? initialProfile : "interviewer1";
    this.currentPose = { ...this._getProfile().poses.rest };
    this.activeAtlasIdx = 0;
    this.prevAtlasIdx = 0;
    this.atlasBlend = 1;

    this.isSpeaking = false;
    this.energyLevel = 0;
    this.timeline = [];
    this.audioElement = null;
    this.analyser = null;
    this.analyserData = null;
    this.fallbackTargetViseme = "rest";
    this.lastFrameTime = performance.now();
    this.rafId = 0;

    this._loadAssets();
  }

  _getProfile() {
    return INTERVIEWER_PROFILES[this.activeProfileKey] || INTERVIEWER_PROFILES.interviewer1;
  }

  _buildProfileData(key, image) {
    const cfg = INTERVIEWER_PROFILES[key];
    const off = document.createElement("canvas");
    off.width = this.width;
    off.height = this.height;
    const octx = off.getContext("2d");
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = "high";
    octx.drawImage(image, 0, 0, this.width, this.height);
    const baseImageData = octx.getImageData(0, 0, this.width, this.height);

    const slitYTable = new Float32Array(this.width);
    for (let x = 0; x < this.width; x++) {
      const nx = Math.max(-1, Math.min(1, (x - cfg.mx) / cfg.halfW));
      slitYTable[x] = cfg.my + cfg.slitSlope * nx + cfg.slitArch * Math.cos(nx * Math.PI * 0.5) - cfg.slitCurve * nx * nx;
    }

    const patchW = cfg.xMax - cfg.xMin;
    const patchH = cfg.yMax - cfg.yMin;
    const patchImage = this.ctx.createImageData(patchW, patchH);

    return {
      cfg,
      baseImageData,
      baseBytes: baseImageData.data,
      slitYTable,
      patchW,
      patchH,
      patchImage
    };
  }

  async _loadAssets() {
    const loadImage = (src) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

    try {
      const profileKeys = Object.keys(INTERVIEWER_PROFILES);
      const [atlas, ...photos] = await Promise.all([
        loadImage(this.atlasUrl),
        ...profileKeys.map(key => loadImage(INTERVIEWER_PROFILES[key].photoUrl).catch(() => null))
      ]);

      profileKeys.forEach((key, idx) => {
        if (photos[idx]) {
          this.profileCache.set(key, this._buildProfileData(key, photos[idx]));
        }
      });

      const aCanvas = document.createElement("canvas");
      aCanvas.width = atlas.width;
      aCanvas.height = atlas.height;
      const actx = aCanvas.getContext("2d");
      actx.drawImage(atlas, 0, 0);
      for (let i = 0; i < VIS_KEYS.length; i++) {
        this.visemePixels.push(
          actx.getImageData(i * this.cellW, 0, this.cellW, this.cellH).data
        );
      }

      this.ready = true;
      this.renderStatic();
      this._startLoop();
    } catch (error) {
      console.warn("Lip-sync asset load failed:", error);
    }
  }

  setProfile(profileKey) {
    const resolved = INTERVIEWER_PROFILES[profileKey] ? profileKey : "interviewer1";
    if (resolved === this.activeProfileKey) return;
    this.activeProfileKey = resolved;
    this.currentPose = { ...this._getProfile().poses.rest };
    if (this.ready) {
      this.renderStatic();
    }
  }

  _getActiveCache() {
    return this.profileCache.get(this.activeProfileKey) || this.profileCache.get("interviewer1");
  }

  renderStatic() {
    const active = this._getActiveCache();
    if (!this.ready || !active) return;
    this.ctx.putImageData(active.baseImageData, 0, 0);
  }

  attachAudio(audioElement, analyser = null) {
    this.audioElement = audioElement;
    this.analyser = analyser;
    this.analyserData = analyser ? new Uint8Array(analyser.fftSize) : null;
  }

  startSpeaking(words = []) {
    this.timeline = buildVisemeTimeline(words);
    this.isSpeaking = true;
    this.fallbackTargetViseme = "slight";
  }

  setFallbackViseme(visemeName) {
    if (this._getProfile().poses[visemeName]) {
      this.fallbackTargetViseme = visemeName;
    }
  }

  stopSpeaking() {
    this.isSpeaking = false;
    this.timeline = [];
    this.energyLevel = 0;
    this.fallbackTargetViseme = "rest";
    this.canvas.style.transform = "";
  }

  _sampleAudioEnergy() {
    if (!this.analyser || !this.analyserData) return this.isSpeaking ? 0.65 : 0;
    this.analyser.getByteTimeDomainData(this.analyserData);
    let sumSq = 0;
    for (let i = 0; i < this.analyserData.length; i++) {
      const sample = (this.analyserData[i] - 128) / 128;
      sumSq += sample * sample;
    }
    const rms = Math.sqrt(sumSq / this.analyserData.length);
    return Math.max(0, Math.min(1, (rms - 0.012) / 0.14));
  }

  _lookupTimelineViseme(timeMs) {
    if (!this.timeline.length) return this.fallbackTargetViseme;
    for (let i = 0; i < this.timeline.length; i++) {
      const cue = this.timeline[i];
      if (timeMs >= cue.startMs && timeMs <= cue.endMs) {
        return cue.viseme;
      }
      if (cue.startMs > timeMs) {
        const gap = cue.startMs - timeMs;
        return gap < 95 ? "slight" : "rest";
      }
    }
    return "rest";
  }

  _startLoop() {
    if (this.rafId) return;
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;
      this._update(now, dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _update(now, dt) {
    const active = this._getActiveCache();
    if (!this.ready || !active) return;

    const poses = active.cfg.poses;
    let targetName = "rest";
    let energy = 0;
    if (this.isSpeaking) {
      if (this.audioElement && !this.audioElement.paused && !this.audioElement.ended) {
        const currentMs = this.audioElement.currentTime * 1000;
        targetName = this._lookupTimelineViseme(currentMs);
        energy = this.analyser ? this._sampleAudioEnergy() : (targetName === "rest" ? 0 : 0.72);
        if (this.analyser && energy < 0.04 && targetName !== "closed") {
          targetName = "rest";
        }
      } else {
        targetName = this.fallbackTargetViseme;
        energy = targetName === "rest" ? 0 : 0.68;
      }
    }

    const baseTarget = poses[targetName] || poses.rest;
    const energyGain = targetName === "rest" || targetName === "closed"
      ? 1
      : 0.74 + 0.42 * energy;

    const targetPose = {
      upperLift: baseTarget.upperLift * energyGain,
      open: baseTarget.open * energyGain,
      jawDrop: baseTarget.jawDrop * energyGain,
      widthScale: 1 + (baseTarget.widthScale - 1) * (0.85 + 0.25 * energy),
      cavityWidth: baseTarget.cavityWidth,
      cornerY: baseTarget.cornerY,
      roundness: baseTarget.roundness
    };

    if (baseTarget.atlasIdx >= 0 && baseTarget.atlasIdx !== this.activeAtlasIdx) {
      this.prevAtlasIdx = this.activeAtlasIdx;
      this.activeAtlasIdx = baseTarget.atlasIdx;
      this.atlasBlend = 0;
    }
    this.atlasBlend = Math.min(1, this.atlasBlend + dt * 22);

    const smoothAlpha = 1 - Math.exp(-dt * (this.isSpeaking ? 26 : 14));
    for (const key of Object.keys(targetPose)) {
      this.currentPose[key] = lerp(this.currentPose[key], targetPose[key], smoothAlpha);
    }
    this.energyLevel = lerp(this.energyLevel, energy, 1 - Math.exp(-dt * 16));

    if (this.isSpeaking || Math.abs(this.currentPose.open) > 0.4) {
      const nodY = Math.sin(now * 0.0055) * (0.4 + this.energyLevel * 1.1);
      const swayX = Math.sin(now * 0.0028) * 0.7;
      const tilt = Math.sin(now * 0.0033) * (0.18 + this.energyLevel * 0.35);
      this.canvas.style.transform = `translate(${swayX.toFixed(2)}px, ${nodY.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg) scale(1.015)`;
    } else {
      const breathY = Math.sin(now * 0.0018) * 0.45;
      this.canvas.style.transform = `translate(0px, ${breathY.toFixed(2)}px) scale(1.01)`;
    }

    const needsMouthWarp = Math.abs(this.currentPose.open) > 0.12
      || Math.abs(this.currentPose.widthScale - 1) > 0.004
      || Math.abs(this.currentPose.upperLift) > 0.12;

    this.ctx.putImageData(active.baseImageData, 0, 0);
    if (needsMouthWarp) {
      this._drawMouthAndJaw(active);
    }
  }

  _drawMouthAndJaw(active) {
    const cfg = active.cfg;
    const pose = this.currentPose;
    const s = active.baseBytes;
    const d = active.patchImage.data;
    const fw = this.width;
    const fh = this.height;
    const pw = active.patchW;
    const cellW = this.cellW;
    const cellH = this.cellH;
    const curInt = this.visemePixels[this.activeAtlasIdx];
    const prevInt = this.visemePixels[this.prevAtlasIdx] || curInt;
    const mix = this.atlasBlend;

    const openBlend = Math.min(1, Math.max(0, pose.open / 4));
    const hZone = cfg.hZone;
    const jawHZone = cfg.jawHZone;

    for (let y = cfg.yMin; y < cfg.yMax; y++) {
      const dyM = y - cfg.my;
      const wyH = Math.abs(dyM) < 48 ? Math.cos((dyM / 48) * Math.PI * 0.5) : 0;
      const rowOffset = (y - cfg.yMin) * pw;

      for (let x = cfg.xMin; x < cfg.xMax; x++) {
        const dx = x - cfg.mx;
        const ax = Math.abs(dx);
        const wx = ax < hZone ? Math.pow(Math.cos((ax / hZone) * Math.PI * 0.5), 1.45) : 0;

        let sx = x;
        if (pose.widthScale !== 1 && wx > 0 && wyH > 0) {
          const factor = 1 + (pose.widthScale - 1) * wx * wyH;
          sx = cfg.mx + dx / factor;
        }

        const mouthW = cfg.halfW * pose.cavityWidth;
        const nx = (x - cfg.mx) / mouthW;
        let openFactor = 0;
        if (Math.abs(nx) < 1) {
          openFactor = Math.pow(Math.cos(nx * Math.PI * 0.5), pose.roundness);
        }

        const cornerLift = Math.abs(nx) < 1.25
          ? pose.cornerY * Math.pow(Math.sin(Math.min(1, Math.abs(nx)) * Math.PI * 0.5), 1.3) * wx
          : 0;

        const sxClamped = Math.max(0, Math.min(fw - 1, Math.round(sx)));
        const baseSlit = active.slitYTable[sxClamped] + cornerLift;
        const uOffset = pose.upperLift * Math.pow(Math.max(0, openFactor), 0.85);
        const lOffset = pose.open * openFactor;
        const yUpper = baseSlit - uOffset;
        const yLower = baseSlit + lOffset;

        let sy = y;
        let inMouth = false;

        if (cfg.isSmilingRest && lOffset < -0.5) {
          const upperDrop = -lOffset * 0.46;
          const lowerLift = -lOffset * 0.54;
          const closeLine = baseSlit - lowerLift;
          const jawWx = ax < jawHZone ? Math.pow(Math.cos((ax / jawHZone) * Math.PI * 0.5), 1.0) : 0;
          if (y < closeLine) {
            if (y > cfg.topAnchor) {
              const upperLipBand = closeLine - 8;
              if (y >= upperLipBand) {
                sy = y - upperDrop;
              } else {
                const t = (y - cfg.topAnchor) / Math.max(1, upperLipBand - cfg.topAnchor);
                sy = y - upperDrop * smoothstep(t);
              }
            }
          } else if (y < cfg.botAnchor) {
            const lowerLipBottom = closeLine + cfg.lowerLipThickness;
            const endLift = lowerLift + (-pose.jawDrop) * jawWx;
            if (y <= lowerLipBottom) {
              const tLip = (y - closeLine) / Math.max(1, cfg.lowerLipThickness);
              sy = y + lerp(lowerLift, endLift, tLip);
            } else {
              const t = 1 - (y - lowerLipBottom) / Math.max(1, cfg.botAnchor - lowerLipBottom);
              sy = y + endLift * smoothstep(t);
            }
          }
        } else if (y >= yUpper && y <= yLower && lOffset + uOffset > 0.45 && curInt) {
          inMouth = true;
        } else if (y < yUpper) {
          if (y > cfg.topAnchor) {
            const lipMove = uOffset - cornerLift;
            const upperLipTop = yUpper - 7;
            if (y >= upperLipTop) {
              sy = y + lipMove;
            } else {
              const t = (y - cfg.topAnchor) / Math.max(1, upperLipTop - cfg.topAnchor);
              sy = y + lipMove * smoothstep(t);
            }
          }
        } else {
          if (y < cfg.botAnchor) {
            const jawWx = ax < jawHZone ? Math.pow(Math.cos((ax / jawHZone) * Math.PI * 0.5), 1.0) : 0;
            const lowerLipBottom = yLower + cfg.lowerLipThickness;
            if (cfg.isSmilingRest) {
              const lipStartShift = lOffset - Math.min(1.35, lOffset * 0.28);
              const fullJaw = lOffset + pose.jawDrop * (1 - openFactor * 0.3) * jawWx;
              if (y <= lowerLipBottom) {
                const tLip = (y - yLower) / Math.max(1, cfg.lowerLipThickness);
                sy = y - lerp(lipStartShift, fullJaw, smoothstep(tLip));
              } else {
                const t = 1 - (y - lowerLipBottom) / Math.max(1, cfg.botAnchor - lowerLipBottom);
                sy = y - fullJaw * smoothstep(t);
              }
            } else {
              const fullDrop = lOffset + pose.jawDrop * (1 - openFactor * 0.3) * jawWx;
              if (y <= lowerLipBottom) {
                sy = y - fullDrop;
              } else {
                const t = 1 - (y - lowerLipBottom) / Math.max(1, cfg.botAnchor - lowerLipBottom);
                sy = y - fullDrop * smoothstep(t);
              }
            }
          }
        }

        const idx = (rowOffset + (x - cfg.xMin)) * 4;

        if (inMouth) {
          const span = Math.max(0.6, yLower - yUpper);
          const vNorm = (y - yUpper) / span;
          const uNorm = (x - cfg.mx) / mouthW;

          const axPos = Math.max(0, Math.min(cellW - 1, (uNorm * 0.48 + 0.5) * cellW));
          const ayPos = Math.max(0, Math.min(cellH - 1, vNorm * (cellH - 1)));
          const ix0 = Math.max(0, Math.min(cellW - 2, Math.floor(axPos)));
          const iy0 = Math.max(0, Math.min(cellH - 2, Math.floor(ayPos)));
          const ifx = axPos - ix0;
          const ify = ayPos - iy0;

          const i00 = (iy0 * cellW + ix0) * 4;
          const i10 = i00 + 4;
          const i01 = i00 + cellW * 4;
          const i11 = i01 + 4;

          const sampleChannel = (arr, ch) =>
            (arr[i00 + ch] * (1 - ifx) + arr[i10 + ch] * ifx) * (1 - ify)
            + (arr[i01 + ch] * (1 - ifx) + arr[i11 + ch] * ifx) * ify;

          let mr, mg, mb;
          if (cfg.isSmilingRest) {
            const depthShade = 1 - 0.52 * Math.pow(Math.min(1, Math.abs(nx)), 1.9);
            const upperCavShadow = 0.55 + 0.45 * smoothstep(vNorm / 0.35);
            const tongueMask = vNorm > 0.42
              ? Math.sin(((vNorm - 0.42) / 0.58) * Math.PI) * Math.max(0, 1 - (nx / 0.85) ** 2)
              : 0;
            const baseR = 46 * upperCavShadow + 76 * tongueMask;
            const baseG = 19 * upperCavShadow + 44 * tongueMask;
            const baseB = 22 * upperCavShadow + 44 * tongueMask;
            mr = baseR * depthShade;
            mg = baseG * depthShade;
            mb = baseB * depthShade;
          } else {
            mr = sampleChannel(curInt, 0);
            mg = sampleChannel(curInt, 1);
            mb = sampleChannel(curInt, 2);
            if (mix < 0.99 && prevInt !== curInt) {
              mr = lerp(sampleChannel(prevInt, 0), mr, mix);
              mg = lerp(sampleChannel(prevInt, 1), mg, mix);
              mb = lerp(sampleChannel(prevInt, 2), mb, mix);
            }
            const topShadow = 0.72 + 0.28 * smoothstep(Math.min(1, vNorm / 0.16));
            const cornerShadow = 1 - 0.45 * Math.pow(Math.min(1, Math.abs(nx)), 2.2);
            const shade = topShadow * cornerShadow;
            mr *= shade; mg *= shade; mb *= shade;
          }

          const edgeDist = Math.min(y - yUpper, yLower - y);
          const alpha = smoothstep(edgeDist / (cfg.isSmilingRest ? 1.8 : 1.4));
          const rimSy = Math.max(0, Math.min(fh - 2, vNorm < 0.5
            ? active.slitYTable[sxClamped] - (cfg.isSmilingRest ? 0.9 : cfg.rimSampleOffset)
            : active.slitYTable[sxClamped] + cfg.rimSampleOffset));
          const rimSx = Math.max(0, Math.min(fw - 2, sx));
          const rIdx = (Math.floor(rimSy) * fw + Math.floor(rimSx)) * 4;

          d[idx]     = Math.round(mr * alpha + s[rIdx] * (1 - alpha));
          d[idx + 1] = Math.round(mg * alpha + s[rIdx + 1] * (1 - alpha));
          d[idx + 2] = Math.round(mb * alpha + s[rIdx + 2] * (1 - alpha));
          d[idx + 3] = 255;
        } else {
          let csy = sy;
          if (openBlend > 0.05 && Math.abs(nx) < 1 && cfg.creasePushScale > 0) {
            const push = cfg.creasePushScale * openBlend * openFactor;
            if (y < yUpper) {
              const dEdge = Math.max(0, yUpper - y);
              if (dEdge < 4.5) csy -= push * smoothstep(1 - dEdge / 4.5);
            } else {
              const dEdge = Math.max(0, y - yLower);
              if (dEdge < 4.5) csy += push * smoothstep(1 - dEdge / 4.5);
            }
          }

          const csx = Math.max(0, Math.min(fw - 2, sx));
          csy = Math.max(0, Math.min(fh - 2, csy));
          const x0 = Math.floor(csx);
          const y0 = Math.floor(csy);
          const fx0 = csx - x0;
          const fy0 = csy - y0;
          const p00 = (y0 * fw + x0) * 4;
          const p10 = p00 + 4;
          const p01 = p00 + fw * 4;
          const p11 = p01 + 4;

          d[idx]     = Math.round((s[p00] * (1 - fx0) + s[p10] * fx0) * (1 - fy0) + (s[p01] * (1 - fx0) + s[p11] * fx0) * fy0);
          d[idx + 1] = Math.round((s[p00 + 1] * (1 - fx0) + s[p10 + 1] * fx0) * (1 - fy0) + (s[p01 + 1] * (1 - fx0) + s[p11 + 1] * fx0) * fy0);
          d[idx + 2] = Math.round((s[p00 + 2] * (1 - fx0) + s[p10 + 2] * fx0) * (1 - fy0) + (s[p01 + 2] * (1 - fx0) + s[p11 + 2] * fx0) * fy0);
          d[idx + 3] = 255;
        }
      }
    }

    this.ctx.putImageData(active.patchImage, cfg.xMin, cfg.yMin);
  }
}
