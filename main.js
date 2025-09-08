// main.js

// --- Polyfill cho undici / fetch trong Node/Electron main process ---
const { Blob } = require("buffer");
if (typeof File === "undefined") {
  global.File = class File extends Blob {
    constructor(chunks, name, options = {}) {
      super(chunks, options);
      this.name = name;
      this.lastModified = options.lastModified || Date.now();
    }
  };
}
if (typeof FormData === "undefined") {
  global.FormData = require("form-data");
}

// --- Electron imports ---
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { autoUpdater } = require("electron-updater"); // 🟢 auto-updater

// --- App imports ---
const { loginToWeb } = require("./products");
const { getItems, categories, getItemDetail, buyItem } = require("./webshop");
const { getRegisterForm, registerAccount } = require("./register");
const { createCharacter } = require("./character");
const { getAccountInfo } = require("./account");

const DataStore = require("./store");

// --- Global state ---
let mainWindow;
let savedBaseUrl = null;
let savedCookiesJSON = null;
let savedUsername = null;
const store = new DataStore();

// --- Create main window ---
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile("index.html");

  // 🚫 Chặn mở DevTools
  mainWindow.webContents.on("devtools-opened", () => {
    mainWindow.webContents.closeDevTools();
  });

  // 🚫 Ẩn menu
  mainWindow.removeMenu();

  // 🟢 Check update khi load xong
  mainWindow.webContents.on("did-finish-load", () => {
    autoUpdater.checkForUpdatesAndNotify();
  });
}

app.on("ready", () => {
  savedBaseUrl = store.get("baseUrl") || null;
  savedCookiesJSON = store.get("cookies") || null;
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// ================= AUTO-UPDATER EVENTS =================
autoUpdater.on("checking-for-update", () => {
  if (mainWindow) mainWindow.webContents.send("update_message", "🔍 Đang kiểm tra bản cập nhật...");
});

autoUpdater.on("update-available", () => {
  if (mainWindow) mainWindow.webContents.send("update_message", "🔄 Có bản cập nhật mới, đang tải...");
});

autoUpdater.on("update-not-available", () => {
  if (mainWindow) mainWindow.webContents.send("update_message", "✅ Bạn đang dùng bản mới nhất.");
});

autoUpdater.on("error", (err) => {
  if (mainWindow) mainWindow.webContents.send("update_message", "❌ Lỗi khi cập nhật: " + err);
});

autoUpdater.on("download-progress", (progressObj) => {
  let msg = `⬇️ Đang tải: ${Math.round(progressObj.percent)}% (${progressObj.transferred}/${progressObj.total})`;
  if (mainWindow) mainWindow.webContents.send("update_message", msg);
});

autoUpdater.on("update-downloaded", () => {
  if (mainWindow) mainWindow.webContents.send("update_message", "✅ Tải xong, app sẽ restart...");
  autoUpdater.quitAndInstall();
});
// ========================================================

// ================= IPC HANDLERS =================

// IPC: CATEGORIES
ipcMain.handle("get-categories", async () => categories);

// IPC: LOGIN
ipcMain.handle("login", async (_event, { baseUrl, username, password }) => {
  try {
    console.log("IPC@login ->", { baseUrl, username });
    const result = await loginToWeb(baseUrl, username, password);
    console.log("IPC@login result:", result);

    if (result && result.success) {
      savedBaseUrl = baseUrl;
      savedCookiesJSON = result.cookies || null;
      savedUsername = username;
      store.set("baseUrl", savedBaseUrl);
      store.set("cookies", savedCookiesJSON);
      return { success: true };
    }
    return { success: false, message: result?.message || "Login failed" };
  } catch (err) {
    console.error("Login error:", err);
    return { success: false, message: err?.message || "Login exception" };
  }
});

// IPC: LOGOUT
ipcMain.handle("logout", async () => {
  savedBaseUrl = null;
  savedCookiesJSON = null;
  savedUsername = null;
  store.set("baseUrl", null);
  store.set("cookies", null);
  return { success: true };
});

// IPC: GET ITEMS
ipcMain.handle("get-items", async (_event, payload = {}) => {
  try {
    const categoryId = Number.isInteger(payload.categoryId) ? payload.categoryId : 0;

    if (!savedBaseUrl || !savedCookiesJSON) {
      console.warn("get-items called without login.");
      return { success: false, items: [], message: "Chưa login" };
    }
    const items = await getItems(savedBaseUrl, savedCookiesJSON, categoryId);
    return { success: true, items };
  } catch (err) {
    console.error("Error get-items:", err);
    return { success: false, items: [], message: err?.message || "Lỗi lấy items" };
  }
});

// IPC: GET ITEM DETAIL
ipcMain.handle("get-item-detail", async (_event, payload) => {
  try {
    if (!payload || !payload.id) {
      console.warn("get-item-detail called without id:", payload);
      return { success: false, message: "Thiếu itemId" };
    }
    if (!savedBaseUrl || !savedCookiesJSON) {
      return { success: false, message: "Chưa login" };
    }

    const item = await getItemDetail(savedBaseUrl, savedCookiesJSON, payload.id);

    return { success: true, item };
  } catch (err) {
    console.error("Error get-item-detail:", err);
    return { success: false, message: err?.message || "Lỗi lấy chi tiết item" };
  }
});

// IPC: BUY ITEM
ipcMain.handle("buy-item", async (_event, payload) => {
  try {
    if (!savedBaseUrl || !savedCookiesJSON) {
      return { success: false, message: "Chưa login" };
    }
    if (!payload || !payload.postUrl) {
      return { success: false, message: "Thiếu postUrl" };
    }

    const result = await buyItem(
      savedBaseUrl,
      savedCookiesJSON,
      payload.postUrl,
      payload.data || {},
      payload.payment
    );

    return result;
  } catch (err) {
    console.error("Error buy-item:", err);
    return { success: false, message: err?.message || "Lỗi mua item" };
  }
});

// IPC: GET REGISTER FORM
ipcMain.handle("get-register-form", async (_event, { baseUrl }) => {
  try {
    if (!baseUrl) return { success: false, message: "Thiếu baseUrl" };
    const result = await getRegisterForm(baseUrl);
    return result;
  } catch (err) {
    console.error("Error get-register-form:", err);
    return { success: false, message: err?.message || "Lỗi lấy form đăng ký" };
  }
});

// IPC: REGISTER ACCOUNT
ipcMain.handle("register", async (_event, payload) => {
  try {
    if (!payload || !payload.baseUrl) {
      return { success: false, message: "Thiếu baseUrl" };
    }

    const result = await registerAccount(payload.baseUrl, payload.data);
    return result;
  } catch (err) {
    console.error("Error register:", err);
    return { success: false, message: err?.message || "Lỗi đăng ký tài khoản" };
  }
});

// IPC: CREATE CHARACTER
ipcMain.handle("create-character", async (_event, payload) => {
  try {
    if (!savedBaseUrl || !savedCookiesJSON) {
      return { success: false, message: "Chưa login" };
    }
    if (!payload || !payload.account || !payload.charName) {
      return { success: false, message: "Thiếu thông tin" };
    }

    const result = await createCharacter(
      savedBaseUrl,
      payload.account,
      payload.charName,
      payload.charClass
    );
    return result;
  } catch (err) {
    console.error("Error create-character:", err);
    return { success: false, message: err.message || "Lỗi tạo nhân vật" };
  }
});

// IPC: GET ACCOUNT INFO
ipcMain.handle("get-account-info", async () => {
  try {
    if (!savedBaseUrl || !savedCookiesJSON) {
      return { success: false, message: "Chưa login" };
    }

    const info = await getAccountInfo(savedBaseUrl, savedCookiesJSON);
    info.username = savedUsername || info.username || "";

    return { success: true, info };
  } catch (err) {
    console.error("Error get-account-info:", err);
    return { success: false, message: err.message };
  }
});
