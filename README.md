# TicTacToe (Electron)

A tiny two-player Tic-Tac-Toe desktop app, used as a proof-of-concept for an automated GitHub Actions build pipeline (Windows `.exe` + macOS `.dmg`, unsigned).

## Run locally

```bash
cd tictactoe
npm install
npm start
```

The installed version is shown in the window footer (read from `package.json`).

## Change the player symbols

Edit the two constants at the top of `renderer.js`:

```js
const PLAYER_ONE_SYMBOL = "1";
const PLAYER_TWO_SYMBOL = "0";
```

## Trigger a build

The workflow `.github/workflows/build.yml` runs on:

- **Tag push** matching `v*` (e.g. `v1.0.0`) — builds and creates a GitHub Release with the installers.
- **Manual run** — GitHub → *Actions* → *Build installers* → *Run workflow* (builds only, no release).

```bash
git tag v1.0.0
git push origin v1.0.0
```

## Download the installers

- **From a release (tag builds):** GitHub repo → *Releases* → pick the version → download `TicTacToe-<version>-win-x64.exe` or `TicTacToe-<version>-mac-universal.dmg`.
- **From any run (incl. manual):** GitHub → *Actions* → open the run → *Artifacts* section at the bottom (`installer-windows-latest`, `installer-macos-latest`).

Builds are **unsigned**:
- Windows SmartScreen may warn → *More info* → *Run anyway*.
- macOS may say the app is damaged/unverified → right-click the app → *Open*, or run `xattr -cr /Applications/TicTacToe.app`.

## Auto-update

The installed app uses `electron-updater` with GitHub Releases (`ishan135/ttt-pipeline`):

- On startup, and then every 4 hours, it checks the latest GitHub Release using `latest.yml` (Windows) / `latest-mac.yml` (macOS).
- If a newer version exists, it downloads in the background. The footer shows the status, then a **Restart to update to vX.Y.Z** button. If you don't click it, the update installs when you quit.
- Update errors (no network, etc.) only show "Update check failed" in the footer. They never stop the game. The updater is off when you run with `npm start`.

**Ship an update:** bump `"version"` in `tictactoe/package.json`, commit, push, then `git tag vX.Y.Z && git push origin vX.Y.Z`. The workflow attaches the installers, `latest.yml`, `latest-mac.yml`, `*.blockmap` and the mac `.zip` to the Release, and installed apps pick it up automatically.

**Platform limits:**
- **Windows:** auto-update works with unsigned builds. SmartScreen may still warn.
- **macOS:** auto-update will **not** install an update unless the app is code signed and notarized. Until signing is added, Mac users must download the new `.dmg` and reinstall manually. The footer will show "Update check failed" on Mac.
- **Private repo:** if the GitHub repo is private, installed apps can't read its Releases without a token, so update checks fail. Auto-update needs the Releases to be publicly readable (for example a public repo or a separate public releases repo).

## Release a new version

1. Bump `"version"` in `tictactoe/package.json` (e.g. `1.0.1`) and run `npm install` so `package-lock.json` matches.
2. Commit: `git commit -am "Release v1.0.1"` and push.
3. Tag and push the tag:
   ```bash
   git tag v1.0.1
   git push origin v1.0.1
   ```
4. Wait for the *Build installers* workflow to finish, then grab the installers from *Releases*.
