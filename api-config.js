let apiBasePromise = null;

export function getApiBaseUrl() {
  if (apiBasePromise) return apiBasePromise;
  apiBasePromise = (async () => {
    if (window.location.protocol !== "file:") {
      try {
        const res = await fetch("/api/status", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data && data.ttsReady) return "";
        }
      } catch {
        // Not running directly on the CareerLaunch Node server.
      }
    }

    const candidates = window.location.hostname === "localhost"
      ? ["http://localhost:3000", "http://127.0.0.1:3000"]
      : ["http://127.0.0.1:3000", "http://localhost:3000"];

    for (const base of candidates) {
      try {
        const res = await fetch(`${base}/api/status`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data && data.ttsReady) return base;
        }
      } catch {
        // Try next loopback host.
      }
    }
    return "";
  })();
  return apiBasePromise;
}
