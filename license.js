// license.js - verify license key + auto logout + countdown + toast (Sheets version, debug)

async function getMachineId() {
  try {
    return await window.electronAPI.getMachineId();
  } catch (e) {
    console.error("Không lấy được MachineID:", e);
    return "MID_ERROR";
  }
}

function base64urlToBuffer(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const raw = atob(s);
  const buffer = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) buffer[i] = raw.charCodeAt(i);
  return buffer;
}

async function parseAndVerify(token, publicKeyPem) {
  const [payloadB64, sigB64] = token.split(".");
  if (!payloadB64 || !sigB64) throw new Error("Token format invalid");

  const payloadBuf = base64urlToBuffer(payloadB64);
  const sigBuf = base64urlToBuffer(sigB64);
  const payloadStr = new TextDecoder().decode(payloadBuf);

  const ok = await window.electronAPI.verifySignature(publicKeyPem, payloadStr, sigBuf);
  if (!ok) throw new Error("Signature invalid");

  return JSON.parse(payloadStr);
}

// ================== Toast ==================
function showToast(message, duration = 4000) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span>${message}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("hide");
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

// ================== License Monitor ==================
let licenseTimer, countdownTimer, blockCheckTimer;

function formatRemaining(seconds) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  let parts = [];
  if (d > 0) parts.push(`${d} ngày`);
  if (h > 0) parts.push(`${h} giờ`);
  if (m > 0) parts.push(`${m} phút`);
  parts.push(`${s} giây`);

  return parts.join(' ');
}

function updateLicenseUI(text) {
  const statusEl = document.getElementById("statusLabel");
  const inModal = document.getElementById("licenseInfoInItemModal");
  if (statusEl) statusEl.textContent = text;
  if (inModal) inModal.textContent = text;
}

function logoutExpired() {
  clearInterval(licenseTimer);
  clearInterval(countdownTimer);
  clearInterval(blockCheckTimer);

  showToast("❌ Key đã hết hạn! Bạn sẽ bị đăng xuất.", 5000);
  updateLicenseUI("❌ Key đã hết hạn");
  showLicenseForm("❌ Key hết hạn, vui lòng nhập lại.");
  performLogoutUI();
}

function logoutBlocked() {
  clearInterval(licenseTimer);
  clearInterval(countdownTimer);
  clearInterval(blockCheckTimer);

  showToast("❌ Key đã bị block! Bạn sẽ bị đăng xuất.", 5000);
  updateLicenseUI("❌ Key bị block");
  showLicenseForm("❌ Key bị block, vui lòng liên hệ admin.");
  performLogoutUI();
}

function startLicenseMonitor(tokenPayload, mid, SHEETS_URL) {
  let exp = tokenPayload.exp;

  if (licenseTimer) clearInterval(licenseTimer);
  if (countdownTimer) clearInterval(countdownTimer);
  if (blockCheckTimer) clearInterval(blockCheckTimer);

  function updateCountdown() {
    const now = Math.floor(Date.now() / 1000);
    const remaining = exp - now;

    if (remaining > 0) {
      updateLicenseUI(`🔓 Key hợp lệ. Còn lại: ${formatRemaining(remaining)}`);
    } else {
      logoutExpired();
    }
  }

  updateCountdown();
  countdownTimer = setInterval(updateCountdown, 3000);

  // ===== Kiểm tra block/unblock & exp mới từ Sheets =====
  blockCheckTimer = setInterval(async () => {
    try {
      const resp = await fetch(`${SHEETS_URL}?mid=${mid}&_=${Date.now()}`);
      if (!resp.ok) {
        console.warn("⚠ Không lấy được trạng thái license từ Sheets");
        return;
      }

      const clientData = await resp.json();
      console.log("📥 License data từ Sheets:", clientData);

      if (clientData.blocked) {
        logoutBlocked();
        return;
      }

      // Cập nhật exp mới nếu khác
      if (clientData.exp && clientData.exp !== exp) {
        exp = clientData.exp;
        console.log("⏱ Expiration updated from Sheets:", exp);
      }

      if (exp <= Math.floor(Date.now() / 1000)) logoutExpired();
    } catch (err) {
      console.error("Lỗi khi fetch license từ Sheets:", err);
    }
  }, 3000);

  // Kiểm tra exp cũ mỗi 10s
  licenseTimer = setInterval(() => {
    if (Math.floor(Date.now() / 1000) >= exp) logoutExpired();
  }, 10000);
}

// ================== DOM ==================
function showLogin() {
  document.getElementById("licenseCard").style.display = "none";
  document.getElementById("loginCard").style.display = "block";
}

function showLicenseForm(msg) {
  document.getElementById("licenseCard").style.display = "block";
  document.getElementById("loginCard").style.display = "none";

  const itemsContainer = document.getElementById("itemsContainer");
  if (itemsContainer) itemsContainer.style.display = "none";

  updateLicenseUI("");
  if (msg) document.getElementById("licenseStatus").textContent = msg;
}

document.addEventListener("DOMContentLoaded", async () => {
  const mid = await getMachineId();
  document.getElementById("machineId").value = mid;

  const publicKeyPem = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAsGjjTV4gsgD+I9hIyPP8fFHRF6sXyduPct6A2xl6JFI=
-----END PUBLIC KEY-----`;

  const SHEETS_URL = "https://script.google.com/macros/s/AKfycbwCG5JKNtBE1boS9j5Vvpt9RD9c7S5y-AShOk45RYtCpcQMsQ-0gjIgMf3m4son_rbmZA/exec";

  const btnVerify = document.getElementById("btnVerify");
  if (btnVerify) {
    btnVerify.addEventListener("click", async () => {
      const token = document.getElementById("licenseKey").value.trim();

      try {
        const payload = await parseAndVerify(token, publicKeyPem);
        if (payload.mid !== mid) throw new Error("Key không dành cho máy này");
        if (payload.exp <= Math.floor(Date.now() / 1000)) throw new Error("Key đã hết hạn");

        // Lấy trạng thái block/unblock & exp từ Sheets
        const resp = await fetch(`${SHEETS_URL}?mid=${mid}&_=${Date.now()}`);
        if (!resp.ok) throw new Error("Không lấy được trạng thái license từ Sheets");
        const clientData = await resp.json();

        if (clientData.blocked) throw new Error("Key đã bị block");
        if (clientData.exp <= Math.floor(Date.now() / 1000)) throw new Error("Key đã hết hạn");

        // Lưu license xuống store
        await window.electronAPI.saveLicense({
          key: token,
          expiredAt: clientData.exp * 1000 // <- sử dụng exp mới từ Sheets
        });

        // Giao diện
        showLogin();
        startLicenseMonitor(payload, mid, SHEETS_URL);
      } catch (e) {
        console.error(e);
        document.getElementById("licenseStatus").textContent = "❌ " + e.message;
      }
    });
  }
});
