const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { setupAutoUpdater } = require("./updater");

function createWindow() {
  const win = new BrowserWindow({
    width: 420,
    useContentSize: true,
    height: 600,
    resizable: false,
    title: "TicTacToe",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.setMenuBarVisibility(false);
  win.loadFile("index.html");
  win.webContents.once("did-finish-load", () => setupAutoUpdater(win));
}

// app.getVersion() returns the "version" field from package.json
ipcMain.handle("get-app-version", () => app.getVersion());

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
