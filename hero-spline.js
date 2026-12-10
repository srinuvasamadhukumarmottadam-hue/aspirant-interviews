const SITE_SHELL_ID = "siteShell";
const LOAD_TIMEOUT_MS = 25000;

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function initHeroSpotlight(card, spotlight) {
  if (!card || !spotlight) return;

  const size = Number(spotlight.dataset.size || 260);
  const half = size / 2;
  let targetX = card.clientWidth * 0.68;
  let targetY = card.clientHeight * 0.35;
  let currentX = targetX;
  let currentY = targetY;
  let velocityX = 0;
  let velocityY = 0;
  let rafId = 0;
  let hovered = false;

  const paint = () => {
    spotlight.style.transform = `translate3d(${(currentX - half).toFixed(1)}px, ${(currentY - half).toFixed(1)}px, 0)`;
  };

  const step = () => {
    const stiffness = 0.14;
    const damping = 0.72;
    const ax = (targetX - currentX) * stiffness;
    const ay = (targetY - currentY) * stiffness;
    velocityX = (velocityX + ax) * damping;
    velocityY = (velocityY + ay) * damping;
    currentX += velocityX;
    currentY += velocityY;
    paint();

    const settled =
      Math.abs(targetX - currentX) < 0.25 &&
      Math.abs(targetY - currentY) < 0.25 &&
      Math.abs(velocityX) < 0.1 &&
      Math.abs(velocityY) < 0.1;

    if (!settled && hovered) {
      rafId = requestAnimationFrame(step);
    } else {
      currentX = targetX;
      currentY = targetY;
      velocityX = 0;
      velocityY = 0;
      paint();
      rafId = 0;
    }
  };

  card.addEventListener("mouseenter", () => {
    hovered = true;
    spotlight.classList.add("is-hovered");
  });

  card.addEventListener("mouseleave", () => {
    hovered = false;
    spotlight.classList.remove("is-hovered");
  });

  card.addEventListener(
    "mousemove",
    event => {
      const rect = card.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;

      if (!hovered) {
        hovered = true;
        spotlight.classList.add("is-hovered");
      }

      if (prefersReducedMotion()) {
        currentX = targetX;
        currentY = targetY;
        paint();
        return;
      }

      if (!rafId) {
        rafId = requestAnimationFrame(step);
      }
    },
    { passive: true }
  );

  paint();
}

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

async function mountSplineScene(stage, canvas) {
  const sceneUrl = canvas.dataset.splineScene;
  if (!sceneUrl || stage.dataset.mounted === "true") return;
  stage.dataset.mounted = "true";

  const showFallback = () => {
    stage.dataset.state = "fallback";
    stage.setAttribute("aria-busy", "false");
    const fallback = stage.querySelector(".hero-spline-fallback");
    if (fallback) fallback.setAttribute("aria-hidden", "false");
  };

  if (!canCreateWebGLContext()) {
    showFallback();
    return;
  }

  let splineApp = null;
  let timedOut = false;
  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    if (stage.dataset.state !== "ready") {
      try {
        splineApp?.dispose?.();
      } catch {
        // Ignore cleanup errors during fallback transition.
      }
      showFallback();
    }
  }, LOAD_TIMEOUT_MS);

  try {
    const { Application } = await import("./vendor/spline-runtime.js");
    if (timedOut) return;

    splineApp = new Application(canvas, { renderer: "webgl", wasmPath: "./vendor/" });
    await splineApp.load(sceneUrl);
    window.clearTimeout(timeoutId);

    if (timedOut) {
      splineApp.dispose?.();
      return;
    }

    stage.dataset.state = "ready";
    stage.setAttribute("aria-busy", "false");
    const loader = stage.querySelector(".hero-spline-loader");
    if (loader) loader.setAttribute("aria-hidden", "true");

    if (typeof ResizeObserver === "function") {
      const resizeObserver = new ResizeObserver(() => {
        if (!canvas.clientWidth || !canvas.clientHeight) return;
        try {
          splineApp?.requestRender?.();
        } catch {
          // Safe no-op if the scene auto-renders.
        }
      });
      resizeObserver.observe(stage);
    }
  } catch (error) {
    console.warn("[CareerLaunch hero-spline] Falling back cleanly:", error);
    window.clearTimeout(timeoutId);
    try {
      splineApp?.dispose?.();
    } catch {
      // Ignore cleanup errors during fallback transition.
    }
    showFallback();
  }
}

function initHeroFullscreen(card, button) {
  if (!card || !button) return;

  const updateLabel = () => {
    const isFullscreen = document.fullscreenElement === card;
    button.setAttribute("aria-pressed", String(isFullscreen));
    const icon = button.querySelector("i");
    const label = button.querySelector("span");
    if (icon) icon.className = isFullscreen ? "bi bi-fullscreen-exit" : "bi bi-arrows-fullscreen";
    if (label) label.textContent = isFullscreen ? "Exit full screen" : "Full screen";
    requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
  };

  if (!card.requestFullscreen) {
    button.hidden = true;
    return;
  }

  button.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === card) {
        await document.exitFullscreen();
      } else {
        await card.requestFullscreen();
      }
    } catch {
      // Ignore browser gesture/fullscreen denial.
    }
  });

  document.addEventListener("fullscreenchange", updateLabel);
}

function initHero3D() {
  const card = document.getElementById("heroSpotlightCard");
  const spotlight = document.getElementById("heroSpotlightCursor");
  const stage = document.getElementById("heroSplineStage");
  const canvas = document.getElementById("heroSplineCanvas");
  const fullscreenBtn = document.getElementById("heroFullscreenBtn");

  initHeroSpotlight(card, spotlight);
  initHeroFullscreen(card, fullscreenBtn);

  if (!stage || !canvas) return;

  const siteShell = document.getElementById(SITE_SHELL_ID);
  const startWhenReady = () => {
    if (siteShell && siteShell.hidden) return;
    if (stage.dataset.mounted === "true") return;

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            observer.disconnect();
            mountSplineScene(stage, canvas);
          }
        },
        { rootMargin: "160px" }
      );
      observer.observe(stage);
      return;
    }

    mountSplineScene(stage, canvas);
  };

  window.addEventListener("careerlaunch:unlocked", () => {
    requestAnimationFrame(startWhenReady);
  });

  if (siteShell && typeof MutationObserver === "function") {
    const attrObserver = new MutationObserver(() => {
      if (!siteShell.hidden) startWhenReady();
    });
    attrObserver.observe(siteShell, { attributes: true, attributeFilter: ["hidden"] });
  }

  startWhenReady();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHero3D, { once: true });
} else {
  initHero3D();
}
