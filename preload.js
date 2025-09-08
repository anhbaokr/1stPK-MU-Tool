// preload.js
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  // --- login / logout ---
  login: (payload) => ipcRenderer.invoke("login", payload),
  logout: () => ipcRenderer.invoke("logout"),

  // --- categories / items ---
  getCategories: () => ipcRenderer.invoke("get-categories"),
  getItems: (payload) => ipcRenderer.invoke("get-items", payload),
  getItemDetail: (payload) => ipcRenderer.invoke("get-item-detail", payload),

  // --- mua item ---
  buyItem: (payload) => ipcRenderer.invoke("buy-item", payload),

  // --- đăng ký tài khoản ---
  getRegisterForm: (payload) => ipcRenderer.invoke("get-register-form", payload),
  register: (payload) => ipcRenderer.invoke("register", payload),

  // --- tạo nhân vật ---
  createCharacter: (payload) => ipcRenderer.invoke("create-character", payload),
  getAccountInfo: () => ipcRenderer.invoke("get-account-info"),

  // 🟢 thêm API nghe thông báo update từ main.js
  onUpdateMessage: (callback) => ipcRenderer.on("update_message", (_event, msg) => callback(msg)),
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
