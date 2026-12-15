# TicTacToe Electron + GitHub Actions pipeline (PoC)
## Problem
Simple 2-player Tic-Tac-Toe Electron app (plain HTML/CSS/JS), electron-builder (NSIS .exe + .dmg, unsigned, appId com.example.tictactoe, v1.0.0), GitHub Actions build on tag v* / workflow_dispatch, artifacts + release on tags.
## Implemented (Dec 2026)
- /app/tictactoe: package.json, main.js, preload.js (version via IPC app.getVersion), index.html, renderer.js (PLAYER_ONE_SYMBOL/PLAYER_TWO_SYMBOL at top), styles.css, package-lock.json
- /app/.github/workflows/build.yml: matrix windows/macos, Node 20, npm ci, electron-builder --publish never, upload-artifact, release job (softprops v2, contents: write only there)
- /app/README.md
- Verified: game logic in browser; real Electron run on Linux (Xvfb) shows "Version 1.0.0"; electron-builder linux dir pack succeeded. NOT verified: Windows/mac installers (need GitHub Actions run).
## Next
- v1.0.1 symbols 1/0 done; v1.0.2 auto-update (electron-updater, updater.js, footer status + restart button, workflow uploads latest*.yml/blockmap/zip) done Dec 2026. Mac auto-update needs signing.
