// ===== STATE =====
let authToken = localStorage.getItem("vaultx_token") || null;
let userEmail = localStorage.getItem("vaultx_email") || "";
let passwordsCache = [];

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  // Ensure modal is hidden on page load
  const modal = document.getElementById("modal-overlay");
  if (modal) modal.hidden = true;

  if (authToken) {
    showDashboard();
  }
  // Listen for password field changes in modal
  const addPwInput = document.getElementById("add-password");
  if (addPwInput) {
    addPwInput.addEventListener("input", () => updateStrength(addPwInput.value));
  }
});

// ===== AUTH TAB SWITCHING =====
function switchTab(tab) {
  const loginTab = document.getElementById("tab-login");
  const signupTab = document.getElementById("tab-signup");
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");
  const indicator = document.getElementById("tab-indicator");

  if (tab === "login") {
    loginTab.classList.add("active");
    signupTab.classList.remove("active");
    loginForm.classList.add("active");
    signupForm.classList.remove("active");
    indicator.classList.remove("right");
  } else {
    signupTab.classList.add("active");
    loginTab.classList.remove("active");
    signupForm.classList.add("active");
    loginForm.classList.remove("active");
    indicator.classList.add("right");
  }
  // Clear errors
  hideEl("login-error");
  hideEl("signup-error");
  hideEl("signup-success");
}

// ===== TOGGLE PASSWORD VISIBILITY =====
function togglePwVisibility(btn) {
  const input = btn.parentElement.querySelector("input");
  if (input.type === "password") {
    input.type = "text";
    btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
  } else {
    input.type = "password";
    btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
  }
}

// ===== SIGNUP =====
async function handleSignup(e) {
  e.preventDefault();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;
  const btn = document.getElementById("signup-btn");

  setLoading(btn, true);
  hideEl("signup-error");
  hideEl("signup-success");

  try {
    const res = await fetch("/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.msg || "Signup failed");

    showEl("signup-success", "Account created! Switching to Sign In...");
    setTimeout(() => switchTab("login"), 1500);
  } catch (err) {
    showEl("signup-error", err.message);
  } finally {
    setLoading(btn, false);
  }
}

// ===== LOGIN =====
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const btn = document.getElementById("login-btn");

  setLoading(btn, true);
  hideEl("login-error");

  try {
    const res = await fetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.msg || "Login failed");

    authToken = data.token;
    userEmail = email;
    localStorage.setItem("vaultx_token", authToken);
    localStorage.setItem("vaultx_email", userEmail);
    showDashboard();
  } catch (err) {
    showEl("login-error", err.message);
  } finally {
    setLoading(btn, false);
  }
}

// ===== LOGOUT =====
function handleLogout() {
  authToken = null;
  userEmail = "";
  passwordsCache = [];
  localStorage.removeItem("vaultx_token");
  localStorage.removeItem("vaultx_email");
  showAuthScreen();
}

// ===== SCREEN SWITCHING =====
function showDashboard() {
  document.getElementById("auth-screen").classList.remove("active");
  document.getElementById("dashboard-screen").classList.add("active");
  document.getElementById("user-email-display").textContent = userEmail;
  fetchPasswords();
}

function showAuthScreen() {
  document.getElementById("dashboard-screen").classList.remove("active");
  document.getElementById("auth-screen").classList.add("active");
}

// ===== FETCH PASSWORDS =====
async function fetchPasswords() {
  try {
    const res = await fetch("/passwords", {
      headers: { Authorization: authToken }
    });

    if (res.status === 401) {
      handleLogout();
      return;
    }

    const data = await res.json();
    passwordsCache = data;
    renderPasswords(data);
    document.getElementById("stat-total").textContent = data.length;
  } catch (err) {
    console.error("Failed to fetch passwords:", err);
  }
}

// ===== RENDER PASSWORD LIST =====
function renderPasswords(passwords) {
  const list = document.getElementById("password-list");
  const empty = document.getElementById("empty-state");

  if (!passwords.length) {
    list.innerHTML = "";
    empty.hidden = false;
    return;
  }

  empty.hidden = true;

  // Color palette for avatars — light on dark
  const colors = [
    "#e0e0e0",
    "#c0c0c0",
    "#a8a8a8",
    "#d5d5d5",
    "#b8b8b8",
    "#cccccc",
    "#dadada",
    "#b0b0b0",
  ];

  list.innerHTML = passwords.map((pw, i) => {
    const initials = pw.site.substring(0, 2);
    const bg = colors[i % colors.length];
    const maskedPw = "•".repeat(Math.min(pw.password.length, 12));

    return `
      <div class="pw-card" style="animation-delay: ${i * 0.06}s" data-site="${pw.site.toLowerCase()}" data-username="${(pw.username || '').toLowerCase()}">
        <div class="pw-avatar" style="background: ${bg}">${initials}</div>
        <div class="pw-info">
          <div class="pw-site">${escapeHtml(pw.site)}</div>
          <div class="pw-username">${escapeHtml(pw.username || "—")}</div>
        </div>
        <div class="pw-password-display">
          <span class="pw-text" id="pw-text-${i}">${maskedPw}</span>
        </div>
        <div class="pw-actions">
          <button class="btn-icon" onclick="toggleShowPw(${i}, '${escapeAttr(pw.password)}')" title="Show/Hide" aria-label="Toggle visibility">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="btn-icon" onclick="copyPassword('${escapeAttr(pw.password)}')" title="Copy" aria-label="Copy password">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
          <button class="btn-icon danger" onclick="deletePassword('${pw.id}')" title="Delete" aria-label="Delete password">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>
    `;
  }).join("");
}

// ===== SHOW / HIDE PASSWORD IN LIST =====
const visiblePasswords = new Set();

function toggleShowPw(index, password) {
  const el = document.getElementById(`pw-text-${index}`);
  if (visiblePasswords.has(index)) {
    el.textContent = "•".repeat(Math.min(password.length, 12));
    visiblePasswords.delete(index);
  } else {
    el.textContent = password;
    visiblePasswords.add(index);
    // Auto-hide after 5 seconds
    setTimeout(() => {
      if (visiblePasswords.has(index)) {
        el.textContent = "•".repeat(Math.min(password.length, 12));
        visiblePasswords.delete(index);
      }
    }, 5000);
  }
}

// ===== COPY PASSWORD =====
async function copyPassword(password) {
  try {
    await navigator.clipboard.writeText(password);
    showToast("Copied to clipboard!", "success");
  } catch {
    // Fallback
    const ta = document.createElement("textarea");
    ta.value = password;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast("Copied to clipboard!", "success");
  }
}

// ===== DELETE PASSWORD =====
async function deletePassword(id) {
  if (!confirm("Delete this password entry?")) return;

  try {
    const res = await fetch(`/passwords/${id}`, {
      method: "DELETE",
      headers: { Authorization: authToken }
    });

    if (!res.ok) throw new Error("Delete failed");

    showToast("Password deleted", "success");
    fetchPasswords();
  } catch (err) {
    showToast("Failed to delete", "error");
  }
}

// ===== ADD PASSWORD MODAL =====
function openAddModal() {
  const modal = document.getElementById("modal-overlay");
  modal.hidden = false;
  modal.style.display = "flex";
  document.getElementById("add-form").reset();
  document.getElementById("generator-options").hidden = true;
  document.getElementById("strength-bar").style.width = "0%";
  document.getElementById("strength-text").textContent = "";
  hideEl("add-error");
  document.body.style.overflow = "hidden";
}

function closeModal(e) {
  // If called with an event (from overlay click), only close if clicking the overlay itself
  if (e && e.target && e.currentTarget && e.target !== e.currentTarget) return;
  const modal = document.getElementById("modal-overlay");
  if (modal) {
    modal.hidden = true;
    modal.style.display = "none";
  }
  document.body.style.overflow = "";
}

// ===== ADD PASSWORD =====
async function handleAddPassword(e) {
  e.preventDefault();
  const site = document.getElementById("add-site").value.trim();
  const username = document.getElementById("add-username").value.trim();
  const password = document.getElementById("add-password").value;
  const btn = document.getElementById("add-submit-btn");

  setLoading(btn, true);
  hideEl("add-error");

  try {
    const res = await fetch("/passwords", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authToken
      },
      body: JSON.stringify({ site, username, password })
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.msg || "Failed to save");

    closeModal();
    showToast("Password saved securely!", "success");
    fetchPasswords();
  } catch (err) {
    showEl("add-error", err.message);
  } finally {
    setLoading(btn, false);
  }
}

// ===== PASSWORD GENERATOR =====
function generatePassword() {
  const opts = document.getElementById("generator-options");
  opts.hidden = !opts.hidden;

  if (!opts.hidden) {
    doGenerate();
  }
}

function doGenerate() {
  const length = parseInt(document.getElementById("gen-length").value);
  const upper = document.getElementById("gen-upper").checked;
  const lower = document.getElementById("gen-lower").checked;
  const digits = document.getElementById("gen-digits").checked;
  const symbols = document.getElementById("gen-symbols").checked;

  let chars = "";
  if (upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (lower) chars += "abcdefghijklmnopqrstuvwxyz";
  if (digits) chars += "0123456789";
  if (symbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";

  if (!chars) chars = "abcdefghijklmnopqrstuvwxyz";

  let password = "";
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);
  for (let i = 0; i < length; i++) {
    password += chars[array[i] % chars.length];
  }

  const input = document.getElementById("add-password");
  input.value = password;
  updateStrength(password);
}

function updateGenLength() {
  const val = document.getElementById("gen-length").value;
  document.getElementById("gen-length-val").textContent = val;
  doGenerate();
}

// Listen for checkbox changes
document.addEventListener("change", (e) => {
  if (e.target.id && e.target.id.startsWith("gen-")) {
    doGenerate();
  }
});

// ===== PASSWORD STRENGTH =====
function updateStrength(password) {
  const bar = document.getElementById("strength-bar");
  const text = document.getElementById("strength-text");

  if (!password) {
    bar.style.width = "0%";
    bar.style.background = "";
    text.textContent = "";
    text.style.color = "";
    return;
  }

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  const levels = [
    { label: "Very Weak", color: "#FF6B6B", width: "16%" },
    { label: "Weak", color: "#E17055", width: "33%" },
    { label: "Fair", color: "#FDCB6E", width: "50%" },
    { label: "Good", color: "#74B9FF", width: "66%" },
    { label: "Strong", color: "#00B894", width: "83%" },
    { label: "Very Strong", color: "#00B894", width: "100%" },
  ];

  const level = levels[Math.min(score, levels.length - 1)];
  bar.style.width = level.width;
  bar.style.background = level.color;
  text.textContent = level.label;
  text.style.color = level.color;
}

// ===== SEARCH / FILTER =====
function filterPasswords() {
  const query = document.getElementById("search-input").value.toLowerCase();
  const cards = document.querySelectorAll(".pw-card");

  cards.forEach(card => {
    const site = card.getAttribute("data-site") || "";
    const username = card.getAttribute("data-username") || "";
    const match = site.includes(query) || username.includes(query);
    card.style.display = match ? "" : "none";
  });
}

// ===== UTILITIES =====
function showEl(id, msg) {
  const el = document.getElementById(id);
  el.hidden = false;
  if (msg) el.textContent = msg;
}

function hideEl(id) {
  const el = document.getElementById(id);
  if (el) el.hidden = true;
}

function setLoading(btn, loading) {
  const text = btn.querySelector(".btn-text");
  const loader = btn.querySelector(".btn-loader");
  if (loading) {
    text.hidden = true;
    loader.hidden = false;
    btn.disabled = true;
  } else {
    text.hidden = false;
    loader.hidden = true;
    btn.disabled = false;
  }
}

function showToast(msg, type = "success") {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.className = `toast toast-${type}`;
  toast.hidden = false;
  setTimeout(() => { toast.hidden = true; }, 2500);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function escapeAttr(str) {
  return str.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, '\\"');
}

// Close modal with Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});
