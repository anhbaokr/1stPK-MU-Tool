// main.js (Admin App) - ĐÃ SỬA
const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const fetch = require("node-fetch");
const { machineIdSync } = require("node-machine-id");
const crypto = require("crypto");

// ===== CONFIG =====
const SHEET_API = "https://script.google.com/macros/s/AKfycbw-DCk41TED43ITI8dYFUvXDZloweK_L-zr4_uZ-pin4LJmw1K4yno0upKg0rHIyIb1/exec";
const PRIVATE_KEY_PATH = path.join(__dirname, "ed25519_private.pem");

// Load private key
let privateKeyPem;
try {
  privateKeyPem = fs.readFileSync(PRIVATE_KEY_PATH, "utf8");
  console.log("🔑 Loaded private key from", PRIVATE_KEY_PATH);
} catch (err) {
  console.error("❌ Không thể load private.pem:", err);
  privateKeyPem = null;
}

// ===== WINDOW =====
let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile("index.html");
  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ===== UTIL =====
async function callGAS(body) {
  try {
    const res = await fetch(SHEET_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const json = await res.json();
    return json;
  } catch (err) {
    console.error("[GAS CALL ERROR]", err);
    return { status: "fail", message: "Lỗi kết nối tới GAS", error: String(err) };
  }
}

// ===== SAVE CLIENT.JSON VỚI TOÀN BỘ USERS =====
async function saveClientFile(licenseData) {
  try {
    const filePath = path.join(__dirname, "client.json");
    
    // ✅ LẤY TOÀN BỘ USERS TỪ SHEETS
    const allUsersResult = await callGAS({ action: "listUsers" });
    
    if (allUsersResult.status === "ok" && Array.isArray(allUsersResult.users)) {
      // Tạo client.json với toàn bộ dữ liệu
      const clientData = {
        timestamp: new Date().toISOString(),
        totalUsers: allUsersResult.users.length,
        currentLicense: licenseData, // License vừa tạo
        allUsers: allUsersResult.users
      };
      
      fs.writeFileSync(filePath, JSON.stringify(clientData, null, 2), "utf8");
      console.log("💾 client.json saved with", allUsersResult.users.length, "users");
      return { 
        status: "ok", 
        path: filePath, 
        userCount: allUsersResult.users.length 
      };
    } else {
      throw new Error("Không lấy được danh sách users từ server");
    }
  } catch (err) {
    console.error("[SAVE ERROR]", err);
    return { status: "fail", message: err.message };
  }
}

// ===== SIGN LICENSE (Ed25519) =====
function signLicense(payload) {
  try {
    if (!privateKeyPem) {
      throw new Error("Private key not loaded");
    }

    const payloadStr = typeof payload === 'string' ? payload : JSON.stringify(payload);
    console.log("[SIGN] Payload to sign:", payloadStr);

    // Tạo key object từ private.pem - SỬA QUAN TRỌNG
    const privateKeyObj = crypto.createPrivateKey({
      key: privateKeyPem,
      format: "pem",
      type: "pkcs8"
    });

    // Ký payload - SỬA: Dùng crypto.sign với Ed25519
    const signature = crypto.sign(null, Buffer.from(payloadStr, 'utf8'), privateKeyObj);
    
    const signatureBase64 = signature.toString("base64");
    console.log("[SIGN] Signature generated:", signatureBase64);

    return {
      token: payloadStr,
      signature: signatureBase64,
      payload: typeof payload === 'string' ? JSON.parse(payload) : payload
    };
  } catch (err) {
    console.error("❌ Sign license error:", err);
    return { token: null, signature: null, payload };
  }
}

// ===== IPC HANDLERS =====
ipcMain.handle("get-machine-id", async () => {
  try {
    return machineIdSync();
  } catch (e) {
    return "unknown-machine-id";
  }
});

ipcMain.handle("listUsers", async () => {
  console.log("[IPC] listUsers");
  return await callGAS({ action: "listUsers" });
});

ipcMain.handle("login", async (_e, payload) => {
  console.log("[IPC] login", payload?.user);
  return await callGAS({ action: "login", ...payload });
});

ipcMain.handle("register", async (_e, payload) => {
  console.log("[IPC] register", payload?.user);
  return await callGAS({ action: "register", ...payload });
});

ipcMain.handle("verifyKey", async (_e, payload) => {
  console.log("[IPC] verifyKey", payload?.mid);
  return await callGAS({ action: "verifyKey", ...payload });
});

ipcMain.handle("updateLicense", async (_e, payload) => {
  console.log("[IPC] updateLicense for", payload?.user || payload?.mid);

  if (!privateKeyPem) {
    return { status: "fail", message: "Private key not available" };
  }

  const license = {
    user: payload.user || "",
    email: payload.email || "",
    phone: payload.phone || "",
    mid: payload.mid,
    exp: payload.exp,
    blocked: payload.blocked || false
  };

  // Ký license bằng private.pem
  const { token, signature } = signLicense(license);
  if (!token || !signature) {
    return { status: "fail", message: "Không thể ký token" };
  }

  // Gửi lên GAS (có cả token + signature)
  const result = await callGAS({
    action: "updateLicense",
    ...license,
    token,
    signature
  });

  if (result.status === "ok") {
    const clientData = { ...license, token, signature };
    saveClientFile(clientData);
    return { 
      status: "ok", 
      token, 
      signature,
      message: "License updated successfully"
    };
  }

  return result;
});

ipcMain.handle("saveClientJson", async (_e, payload) => {
  return saveClientFile(payload);
});

ipcMain.handle("export-users", async () => {
  try {
    const users = await callGAS({ action: "listUsers" });
    if (users.status === "ok" && Array.isArray(users.users)) {
      const { filePath } = await dialog.showSaveDialog(mainWindow, {
        defaultPath: `users_export_${new Date().toISOString().split('T')[0]}.json`,
        filters: [{ name: 'JSON Files', extensions: ['json'] }]
      });
      
      if (filePath) {
        fs.writeFileSync(filePath, JSON.stringify(users.users, null, 2));
        return { status: "ok", message: "Export thành công" };
      }
    }
    return { status: "fail", message: "Export thất bại" };
  } catch (err) {
    return { status: "fail", message: err.message };
  }
});