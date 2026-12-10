const SPLINE_SCENE_URL = "https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode";
const LOAD_TIMEOUT_MS = 25000;

const BONE_IDS = {
  bot: "95b11be5-c203-4914-a8b9-7a05fa62a46c",
  torso: "f9e44b55-1c6c-4300-9515-4bbf9d268cf0",
  head: "3bf648bf-4bd4-4f9f-9bf1-288da3ec4f43",
  headInner: "f9212c6d-779c-4c47-bc10-6534ebb36286",
  leftRoot: "0e40bf46-c74d-4e0a-903b-e7c4adc5d818",
  rightRoot: "4d921147-0652-47bc-830a-a2d9eaffc590"
};

function canCreateWebGLContext() {
  try {
    const probe = document.createElement("canvas");
    return Boolean(
      probe.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
        probe.getContext("webgl", { failIfMajorPerformanceCaveat: false })
    );
  } catch {
    return false;
  }
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

function snapRot(obj) {
  return obj?.rotation
    ? { x: obj.rotation.x || 0, y: obj.rotation.y || 0, z: obj.rotation.z || 0 }
    : { x: 0, y: 0, z: 0 };
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createInterviewerRobot(stage, canvas) {
  let splineApp = null;
  let rig = null;
  let isMounted = false;
  let isReady = false;
  let isSpeaking = false;
  let speakWeight = 0;
  let smoothedEnergy = 0.35;
  let audioElement = null;
  let audioAnalyser = null;
  let freqBuffer = null;
  let rafId = 0;
  let lastTime = performance.now();
  let phaseTime = 0;
  let sceneVisible = true;

  const setRobotState = state => {
    if (stage) stage.dataset.robotState = state;
  };

  const readAudioEnergy = now => {
    if (!isSpeaking) return 0;

    if (audioAnalyser && audioElement && !audioElement.paused && !audioElement.ended) {
      if (!freqBuffer || freqBuffer.length !== audioAnalyser.frequencyBinCount) {
        freqBuffer = new Uint8Array(audioAnalyser.frequencyBinCount);
      }
      audioAnalyser.getByteFrequencyData(freqBuffer);
      let sum = 0;
      const bandEnd = Math.min(freqBuffer.length, 48);
      for (let i = 2; i < bandEnd; i += 1) {
        sum += freqBuffer[i];
      }
      const norm = sum / (Math.max(1, bandEnd - 2) * 165);
      return Math.max(0.22, Math.min(1.0, norm));
    }

    // Conversational syllable envelope for browser SpeechSynthesis playback
    const t = now * 0.001;
    const wave = 0.55 + 0.28 * Math.sin(t * 7.2) + 0.17 * Math.cos(t * 11.4);
    return Math.max(0.28, Math.min(0.95, wave));
  };

  const applyFramePose = (t, dt) => {
    if (!rig || !splineApp) return;

    const targetWeight = isSpeaking ? 1 : 0;
    speakWeight = lerp(speakWeight, targetWeight, Math.min(1, dt * 6.5));
    const rawEnergy = readAudioEnergy(performance.now());
    smoothedEnergy = lerp(smoothedEnergy, rawEnergy, Math.min(1, dt * 11));

    const reduced = prefersReducedMotion();
    const w = reduced ? speakWeight * 0.25 : speakWeight;
    const idleMix = 1 - w;
    const cadence = 0.72 + smoothedEnergy * 0.58;

    // Maintain consistent full-upper-body + arms framing in the interviewer tile
    if (rig.bot) {
      if (rig.bot.scale) {
        rig.bot.scale.x = 0.68;
        rig.bot.scale.y = 0.68;
        rig.bot.scale.z = 0.68;
      }
      if (rig.bot.position) {
        rig.bot.position.y = 92;
      }
    }

    const idleBreath = reduced ? 0 : Math.sin(t * 1.35) * 0.025;
    const idleHeadY = reduced ? 0 : Math.sin(t * 0.65) * 0.075;
    const idleHeadZ = reduced ? 0 : Math.cos(t * 0.55) * 0.03;

    // 1. Torso posture & subtle conversational lean
    if (rig.torso) {
      rig.torso.rotation.x = rig.base.torso.x + idleBreath * idleMix + 0.045 * w;
      rig.torso.rotation.y = rig.base.torso.y + Math.sin(t * 1.25) * 0.065 * w;
    }

    // 2. Head nodding, turn, and tilt while asking questions
    const headNod = Math.sin(t * 3.8) * 0.095 * cadence + Math.cos(t * 2.1) * 0.04;
    const headTurn = Math.sin(t * 1.35) * 0.19 + Math.cos(t * 2.2) * 0.06;
    const headTilt = Math.sin(t * 1.75) * 0.085;

    if (rig.headInner) {
      rig.headInner.rotation.x = rig.base.headInner.x + idleBreath * 0.6 * idleMix + (0.055 + headNod) * w;
      rig.headInner.rotation.y = rig.base.headInner.y + idleHeadY * idleMix + headTurn * w;
      rig.headInner.rotation.z = rig.base.headInner.z + idleHeadZ * idleMix + headTilt * w;
    } else if (rig.head) {
      rig.head.rotation.x = rig.base.head.x + idleBreath * 0.6 * idleMix + (0.055 + headNod) * w;
      rig.head.rotation.y = rig.base.head.y + idleHeadY * idleMix + headTurn * w;
      rig.head.rotation.z = rig.base.head.z + idleHeadZ * idleMix + headTilt * w;
    }

    // 3. Left arm & hand speaking gestures (mirrored cleanly on Spline robot rig)
    const leftLift = 0.44 + Math.max(0, Math.sin(t * 2.05)) * 0.18 * cadence;
    const leftElbowBend = 0.78 + Math.sin(t * 2.95) * 0.16 * cadence;
    const leftForearmFlex = 0.34 - Math.cos(t * 2.65) * 0.14 * cadence;

    if (rig.leftRoot) {
      rig.leftRoot.rotation.x = rig.base.leftRoot.x - 0.1 * idleMix - leftLift * w;
      rig.leftRoot.rotation.z = rig.base.leftRoot.z - 0.06 * idleMix - (0.16 + Math.sin(t * 1.6 + 0.4) * 0.09) * w;
    }
    if (rig.leftElbow) {
      rig.leftElbow.rotation.x = rig.base.leftElbow.x - 0.2 * idleMix - leftElbowBend * w;
      rig.leftElbow.rotation.y = rig.base.leftElbow.y + (0.16 + Math.sin(t * 1.8) * 0.12) * w;
    }
    if (rig.leftForearm) {
      rig.leftForearm.rotation.x = rig.base.leftForearm.x - leftForearmFlex * w;
    }
    if (rig.leftWrist) {
      rig.leftWrist.rotation.y = rig.base.leftWrist.y + Math.sin(t * 3.1) * 0.22 * cadence * w;
      rig.leftWrist.rotation.z = rig.base.leftWrist.z + Math.cos(t * 2.4) * 0.12 * w;
    }

    // 4. Right arm & hand speaking gestures (natural conversational phase offset)
    const rightLift = 0.46 + Math.max(0, Math.sin(t * 2.05 + 1.65)) * 0.19 * cadence;
    const rightElbowBend = 0.82 + Math.sin(t * 2.95 + 1.65) * 0.18 * cadence;
    const rightForearmFlex = 0.36 - Math.cos(t * 2.65 + 1.65) * 0.14 * cadence;

    if (rig.rightRoot) {
      rig.rightRoot.rotation.x = rig.base.rightRoot.x - 0.1 * idleMix - rightLift * w;
      rig.rightRoot.rotation.z = rig.base.rightRoot.z + 0.06 * idleMix + (0.16 + Math.sin(t * 1.6 + 2.1) * 0.1) * w;
    }
    if (rig.rightElbow) {
      rig.rightElbow.rotation.x = rig.base.rightElbow.x - 0.2 * idleMix - rightElbowBend * w;
      rig.rightElbow.rotation.y = rig.base.rightElbow.y - (0.16 + Math.sin(t * 1.8 + 1.4) * 0.12) * w;
    }
    if (rig.rightForearm) {
      rig.rightForearm.rotation.x = rig.base.rightForearm.x - rightForearmFlex * w;
    }
    if (rig.rightWrist) {
      rig.rightWrist.rotation.y = rig.base.rightWrist.y - Math.sin(t * 3.1 + 1.5) * 0.22 * cadence * w;
      rig.rightWrist.rotation.z = rig.base.rightWrist.z - Math.cos(t * 2.4 + 1.5) * 0.12 * w;
    }

    if (stage) {
      stage.dataset.gestureActive = speakWeight > 0.08 ? "true" : "false";
    }
    try {
      splineApp.requestRender();
    } catch {
      // Ignore transient frame errors.
    }
  };

  const loop = now => {
    const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) * 0.001));
    lastTime = now;
    if (isReady && (sceneVisible || isSpeaking || speakWeight > 0.01)) {
      phaseTime += dt;
      applyFramePose(phaseTime, dt);
    }
    rafId = requestAnimationFrame(loop);
  };

  const mount = async () => {
    if (isMounted || !stage || !canvas) return;
    isMounted = true;
    setRobotState("loading");

    if (!canCreateWebGLContext()) {
      setRobotState("fallback");
      return;
    }

    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      if (!isReady) {
        try {
          splineApp?.dispose?.();
        } catch {}
        splineApp = null;
        setRobotState("fallback");
      }
    }, LOAD_TIMEOUT_MS);

    try {
      const { Application } = await import("./vendor/spline-runtime.js");
      if (timedOut) return;

      const sceneUrl = canvas.dataset.splineScene || SPLINE_SCENE_URL;
      splineApp = new Application(canvas, { renderer: "webgl", wasmPath: "./vendor/" });
      await splineApp.load(sceneUrl);
      window.clearTimeout(timeoutId);

      if (timedOut) {
        splineApp.dispose?.();
        return;
      }

      splineApp.setGlobalEvents(false);
      const all = splineApp.getAllObjects();
      const byUuid = id => splineApp.findObjectById(id) || all.find(o => o.uuid === id);

      const bot = byUuid(BONE_IDS.bot);
      if (bot) {
        if (bot.scale) {
          bot.scale.x = 0.68;
          bot.scale.y = 0.68;
          bot.scale.z = 0.68;
        }
        if (bot.position) {
          bot.position.y = 92;
        }
      }

      const torso = byUuid(BONE_IDS.torso);
      const head = byUuid(BONE_IDS.head);
      const headInner = byUuid(BONE_IDS.headInner);
      const leftRoot = byUuid(BONE_IDS.leftRoot);
      const rightRoot = byUuid(BONE_IDS.rightRoot);
      const elbows = all.filter(o => o.name === "elbow");
      const forearms = all.filter(o => o.name === "forearm");
      const wrists = all.filter(o => o.name === "Hand" && o.uuid !== BONE_IDS.rightRoot);

      rig = {
        bot,
        torso,
        head,
        headInner,
        leftRoot,
        rightRoot,
        leftElbow: elbows[0] || null,
        rightElbow: elbows[1] || null,
        leftForearm: forearms[0] || null,
        rightForearm: forearms[1] || null,
        leftWrist: wrists[0] || null,
        rightWrist: wrists[1] || null,
        base: {
          torso: snapRot(torso),
          head: snapRot(head),
          headInner: snapRot(headInner),
          leftRoot: snapRot(leftRoot),
          rightRoot: snapRot(rightRoot),
          leftElbow: snapRot(elbows[0]),
          rightElbow: snapRot(elbows[1]),
          leftForearm: snapRot(forearms[0]),
          rightForearm: snapRot(forearms[1]),
          leftWrist: snapRot(wrists[0]),
          rightWrist: snapRot(wrists[1])
        }
      };

      isReady = true;
      setRobotState("ready");
      lastTime = performance.now();
      applyFramePose(phaseTime, 0.016);
      if (!rafId) rafId = requestAnimationFrame(loop);

      if (typeof ResizeObserver === "function") {
        const resizeObserver = new ResizeObserver(() => {
          if (!canvas.clientWidth || !canvas.clientHeight) return;
          try {
            splineApp?.requestRender?.();
          } catch {}
        });
        resizeObserver.observe(stage);
      }
    } catch {
      window.clearTimeout(timeoutId);
      try {
        splineApp?.dispose?.();
      } catch {}
      splineApp = null;
      setRobotState("fallback");
    }
  };

  const siteShell = document.getElementById("siteShell");
  const tryMountWhenUnlocked = () => {
    if (siteShell && siteShell.hidden) return;
    if (isMounted) return;

    if ("IntersectionObserver" in window && stage) {
      const obs = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            sceneVisible = entry.isIntersecting;
            if (entry.isIntersecting && !isMounted) mount();
          });
        },
        { rootMargin: "320px" }
      );
      obs.observe(stage);
      return;
    }

    mount();
  };

  window.addEventListener("careerlaunch:unlocked", () => {
    requestAnimationFrame(tryMountWhenUnlocked);
  });

  if (siteShell && typeof MutationObserver === "function") {
    const attrObserver = new MutationObserver(() => {
      if (!siteShell.hidden) tryMountWhenUnlocked();
    });
    attrObserver.observe(siteShell, { attributes: true, attributeFilter: ["hidden"] });
  }

  tryMountWhenUnlocked();

  return {
    attachAudio(el, analyser) {
      audioElement = el || null;
      audioAnalyser = analyser || null;
    },
    startSpeaking() {
      isSpeaking = true;
      if (!isMounted && (!siteShell || !siteShell.hidden)) {
        mount();
      }
    },
    stopSpeaking() {
      isSpeaking = false;
    }
  };
}
