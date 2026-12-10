import { getApiBaseUrl } from "./api-config.js";

const loginGate = document.getElementById("loginGate");
const introVideoStage = document.getElementById("introVideoStage");
const introVideoPlayer = document.getElementById("introVideoPlayer");
const introProgress = document.getElementById("introProgress");
const introProgressFill = document.getElementById("introProgressFill");
const skipIntroVideoBtn = document.getElementById("skipIntroVideo");
const siteShell = document.getElementById("siteShell");
const gateLoginForm = document.getElementById("gateLoginForm");
const gateUsernameInput = document.getElementById("gateUsername");
const gatePasswordInput = document.getElementById("gatePassword");
const toggleGatePassword = document.getElementById("toggleGatePassword");
const gateAutofillToggle = document.getElementById("gateAutofillToggle");
const gateAutofillBtn = document.getElementById("gateAutofillBtn");
const gateLoginError = document.getElementById("gateLoginError");
const gateLoginSubmit = document.getElementById("gateLoginSubmit");

const AUTOFILL_ENABLED_KEY = "careerlaunch-autofill-enabled";
const SAVED_CREDENTIALS_KEY = "careerlaunch-saved-credentials";
const DEFAULT_LOGIN_CREDENTIALS = {
  username: "madhukumar@gmail.com",
  password: ["Nani", "@123"].join("")
};

function isAutofillEnabled() {
  try {
    return localStorage.getItem(AUTOFILL_ENABLED_KEY) !== "false";
  } catch {
    return true;
  }
}

function setAutofillEnabled(enabled) {
  if (gateAutofillToggle) {
    gateAutofillToggle.checked = Boolean(enabled);
  }
  try {
    localStorage.setItem(AUTOFILL_ENABLED_KEY, enabled ? "true" : "false");
    if (!enabled) {
      localStorage.removeItem(SAVED_CREDENTIALS_KEY);
    }
  } catch {
    // Keep preference in memory for this visit when storage is blocked.
  }
}

function getSavedCredentials() {
  try {
    const raw = localStorage.getItem(SAVED_CREDENTIALS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.username === "string" && typeof parsed.password === "string" && parsed.username && parsed.password) {
        return { username: parsed.username, password: parsed.password };
      }
    }
  } catch {
    // Fall back cleanly to default credentials.
  }
  return DEFAULT_LOGIN_CREDENTIALS;
}

function saveCredentials(username, password) {
  if (!username || !password) return;
  try {
    localStorage.setItem(SAVED_CREDENTIALS_KEY, JSON.stringify({ username, password }));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

function applyLoginAutofill(force = false) {
  const enabled = force || isAutofillEnabled();
  if (gateAutofillToggle) {
    gateAutofillToggle.checked = enabled;
  }
  if (!enabled) return;

  const creds = getSavedCredentials();
  if (gateUsernameInput && (force || !gateUsernameInput.value.trim())) {
    gateUsernameInput.value = creds.username;
  }
  if (gatePasswordInput && (force || !gatePasswordInput.value)) {
    gatePasswordInput.value = creds.password;
  }
}

const loginButton = document.getElementById("loginButton");
const loginButtonLabel = document.getElementById("loginButtonLabel");
const loginButtonIcon = document.getElementById("loginButtonIcon");
const loginModalEl = document.getElementById("loginModal");
const signedInUsername = document.getElementById("signedInUsername");
const signedInAvatar = document.getElementById("signedInAvatar");
const logoutButton = document.getElementById("logoutButton");

let currentUser = null;

if (introVideoPlayer) {
  introVideoPlayer.addEventListener("timeupdate", () => {
    const progress = introVideoPlayer.duration
      ? Math.min(100, (introVideoPlayer.currentTime / introVideoPlayer.duration) * 100)
      : 0;
    if (introProgressFill) introProgressFill.style.width = `${progress}%`;
    if (introProgress) introProgress.setAttribute("aria-valuenow", String(Math.round(progress)));
  });
}

function setGateError(message) {
  if (!gateLoginError) return;
  if (!message) {
    gateLoginError.hidden = true;
    gateLoginError.textContent = "";
    return;
  }
  gateLoginError.textContent = message;
  gateLoginError.hidden = false;
}

function updateUserBadge(user) {
  currentUser = user && user.username ? user : null;
  const isLoggedIn = Boolean(currentUser);

  if (loginButton) {
    loginButton.classList.toggle("is-authenticated", isLoggedIn);
    loginButton.setAttribute(
      "aria-label",
      isLoggedIn ? `Signed in as ${currentUser.username}` : "Account session"
    );
  }
  if (loginButtonLabel) {
    loginButtonLabel.textContent = isLoggedIn ? currentUser.username : "Login";
  }
  if (loginButtonIcon) {
    loginButtonIcon.className = isLoggedIn ? "bi bi-person-check-fill" : "bi bi-person-circle";
  }
  if (isLoggedIn) {
    if (signedInUsername) signedInUsername.textContent = currentUser.username;
    if (signedInAvatar) signedInAvatar.textContent = currentUser.username.charAt(0).toUpperCase();
  }
}

function stopIntroVideo() {
  if (introVideoPlayer) {
    introVideoPlayer.pause();
    introVideoPlayer.currentTime = 0;
    introVideoPlayer.onended = null;
    introVideoPlayer.onerror = null;
  }
  if (introProgressFill) introProgressFill.style.width = "0%";
  if (introProgress) introProgress.setAttribute("aria-valuenow", "0");
  if (introVideoStage) {
    introVideoStage.hidden = true;
    introVideoStage.inert = true;
  }
}

function showLoginGate(focusInput = true) {
  stopIntroVideo();
  updateUserBadge(null);
  document.querySelectorAll(".modal-backdrop").forEach(el => el.remove());
  document.body.classList.remove("auth-checking", "modal-open");
  document.body.style.removeProperty("overflow");
  document.body.style.removeProperty("padding-right");
  document.body.classList.add("auth-locked");
  if (siteShell) {
    siteShell.hidden = true;
    siteShell.inert = true;
  }
  if (loginGate) {
    loginGate.hidden = false;
    loginGate.inert = false;
  }
  setGateError("");
  applyLoginAutofill(false);
  window.dispatchEvent(new CustomEvent("careerlaunch:locked"));
  window.scrollTo({ top: 0, behavior: "instant" });
  if (focusInput) {
    requestAnimationFrame(() => {
      if (gateUsernameInput && !gateUsernameInput.value.trim()) {
        gateUsernameInput.focus();
      } else if (gateLoginSubmit) {
        gateLoginSubmit.focus();
      }
    });
  }
}

function unlockWebsite(user) {
  stopIntroVideo();
  updateUserBadge(user);
  document.body.classList.remove("auth-checking", "auth-locked");
  if (loginGate) {
    loginGate.hidden = true;
    loginGate.inert = true;
  }
  if (siteShell) {
    siteShell.hidden = false;
    siteShell.inert = false;
  }
  setGateError("");
  window.scrollTo({ top: 0, behavior: "instant" });
  window.dispatchEvent(new CustomEvent("careerlaunch:unlocked", { detail: { user } }));
}

function playIntroThenUnlock(user) {
  if (!introVideoStage || !introVideoPlayer) {
    unlockWebsite(user);
    return;
  }

  updateUserBadge(user);
  document.body.classList.remove("auth-checking");
  document.body.classList.add("auth-locked");
  if (loginGate) {
    loginGate.hidden = true;
    loginGate.inert = true;
  }
  introVideoStage.hidden = false;
  introVideoStage.inert = false;

  let fallbackTimer = 0;
  const finishIntro = () => {
    clearTimeout(fallbackTimer);
    if (introVideoStage.hidden) return;
    stopIntroVideo();
    unlockWebsite(user);
  };

  if (skipIntroVideoBtn) {
    skipIntroVideoBtn.onclick = finishIntro;
  }

  introVideoPlayer.currentTime = 0;
  introVideoPlayer.muted = true;
  introVideoPlayer.onended = finishIntro;
  introVideoPlayer.onerror = finishIntro;
  fallbackTimer = setTimeout(finishIntro, 12000);
  introVideoPlayer.play().catch(() => {
    finishIntro();
  });
}

async function restoreSession() {
  let settled = false;
  const fallbackTimer = setTimeout(() => {
    if (!settled) showLoginGate(false);
  }, 1500);

  try {
    const apiBase = await getApiBaseUrl();
    const res = await fetch(`${apiBase}/api/session`, {
      credentials: apiBase ? "include" : "same-origin",
      cache: "no-store"
    });
    settled = true;
    clearTimeout(fallbackTimer);
    if (!res.ok) {
      showLoginGate(true);
      return;
    }
    const data = await res.json();
    if (data.authenticated && data.user) {
      unlockWebsite(data.user);
    } else {
      showLoginGate(true);
    }
  } catch {
    settled = true;
    clearTimeout(fallbackTimer);
    showLoginGate(true);
  }
}

if (toggleGatePassword && gatePasswordInput) {
  toggleGatePassword.addEventListener("click", () => {
    const isHidden = gatePasswordInput.type === "password";
    gatePasswordInput.type = isHidden ? "text" : "password";
    toggleGatePassword.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
    const icon = toggleGatePassword.querySelector("i");
    if (icon) icon.className = isHidden ? "bi bi-eye-slash" : "bi bi-eye";
  });
}

[gateUsernameInput, gatePasswordInput].forEach((input) => {
  input?.addEventListener("input", () => setGateError(""));
});

if (gateAutofillToggle) {
  gateAutofillToggle.addEventListener("change", () => {
    const enabled = gateAutofillToggle.checked;
    setAutofillEnabled(enabled);
    setGateError("");
    if (enabled) {
      applyLoginAutofill(true);
    } else {
      if (gateUsernameInput) gateUsernameInput.value = "";
      if (gatePasswordInput) gatePasswordInput.value = "";
      gateUsernameInput?.focus();
    }
  });
}

if (gateAutofillBtn) {
  gateAutofillBtn.addEventListener("click", () => {
    setAutofillEnabled(true);
    applyLoginAutofill(true);
    setGateError("");
    gateLoginSubmit?.focus();
  });
}

if (gateLoginForm) {
  gateLoginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setGateError("");

    const username = gateUsernameInput ? gateUsernameInput.value.trim() : "";
    const password = gatePasswordInput ? gatePasswordInput.value : "";
    if (!username || !password) {
      setGateError("Please enter both your username and password.");
      return;
    }

    if (gateLoginSubmit) {
      gateLoginSubmit.disabled = true;
      gateLoginSubmit.textContent = "Signing in...";
    }

    try {
      const apiBase = await getApiBaseUrl();
      const res = await fetch(`${apiBase}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: apiBase ? "include" : "same-origin",
        body: JSON.stringify({ username, password })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        if (res.status === 400 || res.status === 401) {
          setGateError(data?.error || "Invalid username or password.");
        } else {
          setGateError("CareerLaunch backend server is not active on this URL. Run 'npm start' and open http://127.0.0.1:3000/.");
        }
        return;
      }

      if (gateAutofillToggle?.checked ?? isAutofillEnabled()) {
        saveCredentials(username, password);
      }
      if (window.PasswordCredential && navigator.credentials?.store) {
        try {
          await navigator.credentials.store(
            new window.PasswordCredential({ id: username, password })
          );
        } catch {
          // Browser credential storage is optional.
        }
      }

      if (gatePasswordInput) {
        gatePasswordInput.value = "";
        gatePasswordInput.type = "password";
      }
      if (toggleGatePassword) {
        toggleGatePassword.setAttribute("aria-label", "Show password");
        const icon = toggleGatePassword.querySelector("i");
        if (icon) icon.className = "bi bi-eye";
      }
      playIntroThenUnlock(data.user);
    } catch {
      setGateError("Unable to reach the server. Please make sure CareerLaunch is running.");
    } finally {
      if (gateLoginSubmit) {
        gateLoginSubmit.disabled = false;
        gateLoginSubmit.innerHTML = 'Login &amp; Enter Website <i class="bi bi-arrow-right ms-2" aria-hidden="true"></i>';
      }
    }
  });
}

if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    try {
      const apiBase = await getApiBaseUrl();
      await fetch(`${apiBase}/api/logout`, {
        method: "POST",
        credentials: apiBase ? "include" : "same-origin"
      });
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      if (loginModalEl && window.bootstrap?.Modal && loginModalEl.classList.contains("show")) {
        await new Promise((resolve) => {
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            resolve();
          };
          loginModalEl.addEventListener("hidden.bs.modal", finish, { once: true });
          setTimeout(finish, 350);
          bootstrap.Modal.getOrCreateInstance(loginModalEl).hide();
        });
      }
      if (gateUsernameInput) gateUsernameInput.value = "";
      if (gateAutofillToggle?.checked ?? isAutofillEnabled()) {
        saveCredentials(username, password);
      }
      if (window.PasswordCredential && navigator.credentials?.store) {
        try {
          await navigator.credentials.store(
            new window.PasswordCredential({ id: username, password })
          );
        } catch {
          // Browser credential storage is optional.
        }
      }

      if (gatePasswordInput) {
        gatePasswordInput.value = "";
        gatePasswordInput.type = "password";
      }
      showLoginGate(true);
    } finally {
      logoutButton.disabled = false;
    }
  });
}

restoreSession();
