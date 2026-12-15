// Player symbols: change these two lines to change the game symbols.
const PLAYER_ONE_SYMBOL = "1";
const PLAYER_TWO_SYMBOL = "0";

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const newGameBtn = document.getElementById("new-game");

let cells;
let current;
let gameOver;

function findWinner() {
  for (const [a, b, c] of WIN_LINES) {
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return { symbol: cells[a], line: [a, b, c] };
    }
  }
  return null;
}

function playerLabel(symbol) {
  return symbol === PLAYER_ONE_SYMBOL ? "Player 1" : "Player 2";
}

function render(winningLine = []) {
  boardEl.querySelectorAll(".cell").forEach((btn, i) => {
    btn.textContent = cells[i] || "";
    btn.disabled = gameOver || Boolean(cells[i]);
    btn.classList.toggle("p1", cells[i] === PLAYER_ONE_SYMBOL);
    btn.classList.toggle("p2", cells[i] === PLAYER_TWO_SYMBOL);
    btn.classList.toggle("win", winningLine.includes(i));
  });
}

function play(index) {
  if (gameOver || cells[index]) return;
  cells[index] = current;
  const winner = findWinner();
  if (winner) {
    gameOver = true;
    statusEl.textContent = `${playerLabel(winner.symbol)} (${winner.symbol}) wins!`;
    render(winner.line);
    return;
  }
  if (cells.every(Boolean)) {
    gameOver = true;
    statusEl.textContent = "It's a draw!";
    render();
    return;
  }
  current = current === PLAYER_ONE_SYMBOL ? PLAYER_TWO_SYMBOL : PLAYER_ONE_SYMBOL;
  statusEl.textContent = `${playerLabel(current)}'s turn (${current})`;
  render();
}

function newGame() {
  cells = Array(9).fill(null);
  current = PLAYER_ONE_SYMBOL;
  gameOver = false;
  statusEl.textContent = `${playerLabel(current)}'s turn (${current})`;
  render();
}

for (let i = 0; i < 9; i++) {
  const btn = document.createElement("button");
  btn.className = "cell";
  btn.dataset.testid = `cell-${i}`;
  btn.setAttribute("aria-label", `Cell ${i + 1}`);
  btn.addEventListener("click", () => play(i));
  boardEl.appendChild(btn);
}

newGameBtn.addEventListener("click", newGame);
newGame();

const versionEl = document.getElementById("version");
if (window.appInfo) {
  window.appInfo.getVersion().then((v) => { versionEl.textContent = v; });
} else {
  versionEl.textContent = "browser preview";
}

const updateStatusEl = document.getElementById("update-status");
const installBtn = document.getElementById("install-update");

const UPDATE_MESSAGES = {
  checking: () => "Checking for updates…",
  "update-available": (d) => `Update v${d.version} available`,
  downloading: (d) => `Downloading update… ${d.percent}%`,
  downloaded: () => "",
  "up-to-date": () => "Up to date",
  error: () => "Update check failed",
};

function showUpdateStatus(data) {
  const message = UPDATE_MESSAGES[data.status];
  updateStatusEl.textContent = message ? message(data) : "";
  updateStatusEl.title = data.status === "error" ? data.message || "" : "";
  installBtn.hidden = data.status !== "downloaded";
  if (data.status === "downloaded") installBtn.textContent = `Restart to update to v${data.version}`;
}

if (window.appInfo && window.appInfo.onUpdateStatus) {
  window.appInfo.onUpdateStatus(showUpdateStatus);
  installBtn.addEventListener("click", () => window.appInfo.installUpdate());
}
