// preload.js
const { contextBridge, ipcRenderer } = require("electron");

console.log("✅ preload.js loaded");
contextBridge.exposeInMainWorld("electronAPI", {
  // --- Machine ID ---
  getMachineId: () => ipcRenderer.invoke("get-machine-id"),

  // --- Verify chữ ký ---
  verifySignature: (publicKeyPem, payload, sigBuf) =>
    ipcRenderer.invoke("verify-signature", { publicKeyPem, payload, sigBuf }),

  // --- Login / Logout ---
  login: (payload) => ipcRenderer.invoke("login", payload),
  logout: () => ipcRenderer.invoke("logout"),

  // --- Categories / Items ---
  getCategories: () => ipcRenderer.invoke("get-categories"),
  getItems: (payload) => ipcRenderer.invoke("get-items", payload),
  getItemDetail: (payload) => ipcRenderer.invoke("get-item-detail", payload),
  buyItem: (payload) => ipcRenderer.invoke("buy-item", payload),
  
  
  // --- Ranking 🆕 ---
  getRanking: () => getRankingData(store.get('baseUrl'), store.get('cookies')),

  // --- Register ---
  getRegisterForm: (payload) => ipcRenderer.invoke("get-register-form", payload),
  register: (payload) => ipcRenderer.invoke("register", payload),

  // --- Character ---
  createCharacter: (payload) => ipcRenderer.invoke("create-character", payload),
  getAccountInfo: () => ipcRenderer.invoke("get-account-info"),

  // --- Auto-update ---
  onUpdateMessage: (callback) =>
    ipcRenderer.on("update_message", (_event, msg) => callback(msg)),
  onUpdateReady: (callback) =>
    ipcRenderer.on("update_ready", (_event, msg) => callback(msg)),
  doUpdate: () => ipcRenderer.send("do-update"),

  // --- License ---
  saveLicense: (key, expiredAt) => ipcRenderer.invoke("save-license", { key, expiredAt }),
  checkKeyValid: () => ipcRenderer.invoke("check-key-valid"),  // ✅ thêm dòng này
  saveLicense: (info) => ipcRenderer.invoke("save-license", info),

  
});
// --- Chặn phím tắt mở DevTools ---
window.addEventListener("keydown", (e) => {
  if (
    (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "C" || e.key === "J")) || // Ctrl+Shift+I / C / J
    (e.ctrlKey && e.key === "U") || // Ctrl+U (View Source)
    e.key === "F12"
  ) {
    e.preventDefault();
    e.stopPropagation();
  }
});
