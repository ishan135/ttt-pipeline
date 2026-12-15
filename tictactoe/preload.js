const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("appInfo", {
  getVersion: () => ipcRenderer.invoke("get-app-version"),
  onUpdateStatus: (callback) => ipcRenderer.on("update-status", (_event, data) => callback(data)),
  installUpdate: () => ipcRenderer.invoke("install-update"),
});
