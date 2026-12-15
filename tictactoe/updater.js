const { app, ipcMain } = require("electron");

const CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000;

let initialized = false;
let currentWin = null;

function send(status, data = {}) {
  try {
    if (currentWin && !currentWin.isDestroyed()) {
      currentWin.webContents.send("update-status", { status, ...data });
    }
  } catch (_) {}
}

// Safe to call more than once (e.g. window reload or re-created window):
// handlers and timers are registered a single time, only the target window changes.
function setupAutoUpdater(win) {
  currentWin = win;
  if (initialized) return;
  initialized = true;

  ipcMain.handle("install-update", () => {
    try {
      require("electron-updater").autoUpdater.quitAndInstall();
    } catch (err) {
      send("error", { message: err.message });
    }
  });

  if (!app.isPackaged) {
    console.log("Auto-update skipped (dev mode)");
    return;
  }

  try {
    const { autoUpdater } = require("electron-updater");
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;

    autoUpdater.on("checking-for-update", () => send("checking"));
    autoUpdater.on("update-available", (info) => send("update-available", { version: info.version }));
    autoUpdater.on("update-not-available", () => send("up-to-date"));
    autoUpdater.on("download-progress", (p) => send("downloading", { percent: Math.round(p.percent) }));
    autoUpdater.on("update-downloaded", (info) => send("downloaded", { version: info.version }));
    autoUpdater.on("error", (err) => send("error", { message: (err && err.message) || String(err) }));

    const check = () => {
      try {
        autoUpdater.checkForUpdates().catch((err) => send("error", { message: err.message }));
      } catch (err) {
        send("error", { message: err.message });
      }
    };
    check();
    setInterval(check, CHECK_INTERVAL_MS);
  } catch (err) {
    send("error", { message: err.message });
  }
}

module.exports = { setupAutoUpdater };
