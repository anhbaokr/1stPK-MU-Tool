// preload.js - ĐÃ SỬA
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  // User management
  listUsers: () => ipcRenderer.invoke("listUsers"),
  updateLicense: (payload) => ipcRenderer.invoke("updateLicense", payload),
  saveClientJson: (payload) => ipcRenderer.invoke("saveClientJson", payload),
  exportUsers: () => ipcRenderer.invoke("export-users"),
  
  // Auth functions
  login: (payload) => ipcRenderer.invoke("login", payload),
  register: (payload) => ipcRenderer.invoke("register", payload),
  verifyKey: (payload) => ipcRenderer.invoke("verifyKey", payload),
  
  // System info
  getMachineId: () => ipcRenderer.invoke("get-machine-id")
});