"use strict";

const playView = document.querySelector("#play-view");
const boardElement = document.querySelector("#board");
const glass = document.querySelector("#glass");
const globe = document.querySelector("#globe");
const result = document.querySelector("#result");
const advance = document.querySelector("#advance");
const notice = document.querySelector("#notice");
const undoButton = document.querySelector("#undo");
const restartButton = document.querySelector("#restart");
const hintButton = document.querySelector("#hint");
const shakeButton = document.querySelector("#shake");
const directionButtons = [...document.querySelectorAll("[data-direction]")];
const progress = document.querySelector("#button-progress");
const miniKnit = document.querySelector("#knit-mini");
const resultKnit = document.querySelector("#result-knit");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const moveSnow = makeSnow(document.querySelector("#snow"), reducedMotion);
const boardList = BOARDS.map(makeBoard);
const fishMarker = document.createElement("span");
const fishCanvas = document.createElement("canvas");
fishMarker.className = "fish-marker";
fishCanvas.width = FISH_SIZE;
fishCanvas.height = FISH_SIZE;
fishMarker.append(fishCanvas);

let stage = 0;
let board;
let state;
let stagesCleared = 0;
let stageMoves = [];
let history = [];
let facing = 1;
let hintedDirection;
let hasHint = false;
let cells = [];
let gesture;
let currentFish = DEFAULT_FISH;
let currentSweater = DEFAULT_SWEATER;

function render() {
  const { position, mask, won } = state;
  const row = Math.floor(position / board.width);
  const column = position % board.width;
  fishMarker.style.transform = `translate(${column * 100}%, ${row * 100}%)`;
  drawFish(fishCanvas, currentFish, facing);
  cells[board.exit].classList.toggle("open", mask === board.fullMask);
  let collected = 0;
  board.buttons.forEach((cell, index) => {
    const found = Boolean(mask & (1 << index));
    cells[cell].classList.toggle("gone", found);
    progress.children[index].classList.toggle("found", found);
    if (found) collected += 1;
  });
  progress.setAttribute("aria-label", `${collected} of 3 buttons recovered`);
  boardElement.setAttribute("aria-label", `${board.name}. Fish at column ${column + 1}, row ${row + 1}. ${collected} of 3 buttons recovered.`);
  document.querySelector("#moves").textContent = history.length;
  drawSweater(miniKnit, currentSweater, collected);
  miniKnit.setAttribute("aria-label", currentSweater.name);
  undoButton.disabled = won || history.length === 0;
  for (const control of [...directionButtons, restartButton, hintButton, shakeButton]) control.disabled = won;
  for (const button of directionButtons) button.classList.toggle("recommended", button.dataset.direction === hintedDirection);
  hintButton.setAttribute("aria-pressed", String(hasHint));
  if (won) {
    drawSweater(resultKnit, currentSweater, 3);
    resultKnit.setAttribute("aria-label", `Repaired ${currentSweater.name}`);
  }
}

function clearHint() {
  hintedDirection = undefined;
  hasHint = false;
}

function loadStage(nextStage) {
  stage = nextStage;
  board = boardList[stage];
  state = { position: board.start, mask: 0, won: false };
  history = [];
  facing = 1;
  clearHint();
  notice.textContent = "";
  result.hidden = true;
  boardElement.style.setProperty("--columns", board.width);
  boardElement.style.setProperty("--rows", board.height);
  cells = Array.from(board.cells, tile => {
    const cell = document.createElement("span");
    cell.className = "cell";
    if (tile === "#") cell.classList.add("wall");
    if (tile === "E") cell.classList.add("exit");
    if (tile === "o") cell.classList.add("token");
    return cell;
  });
  boardElement.replaceChildren(...cells, fishMarker);
  document.querySelector("#stage-count").textContent = `Stage ${stage + 1} of ${boardList.length}`;
  document.querySelector("#level-title").textContent = board.name;
  document.querySelector("#level-description").textContent = board.description;
  render();
}

function celebrate() {
  stagesCleared = stage + 1;
  stageMoves[stage] = history.length;
  const last = stagesCleared === boardList.length;
  const total = stageMoves.reduce((sum, moves) => sum + moves, 0);
  document.querySelector("#result-title").textContent = last ? "Sweater saved!" : "Buttons back on!";
  document.querySelector("#result-description").textContent = last
    ? `All nine buttons recovered in ${total} moves. Warsaw can sleep easy.`
    : `Three buttons recovered in ${history.length} moves.`;
  advance.textContent = last ? "Play again" : `Play ${boardList[stagesCleared].name}`;
  result.hidden = false;
  advance.focus();
  notice.textContent = last ? "All three stages complete." : `${board.name} complete.`;
}

function tilt(direction) {
  if (state.won) return;
  const [dx, dy] = DIRECTIONS[direction];
  moveSnow(dx, dy);
  const previous = state;
  const next = slide(board, previous, direction);
  if (previous.position === next.position) {
    notice.textContent = "Blocked in that direction.";
    return;
  }
  history.push({ state, facing });
  state = next;
  facing = dx || facing;
  clearHint();
  notice.textContent = "";
  if (next.mask !== previous.mask) {
    notice.textContent = next.mask === board.fullMask ? "All three recovered. Head for the glowing exit!" : "Button recovered.";
  }
  if (next.won) celebrate();
  render();
}

for (const button of directionButtons) {
  button.addEventListener("click", () => tilt(button.dataset.direction));
}

const directionKeys = {
  ArrowUp: "up", w: "up", ArrowDown: "down", s: "down",
  ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right",
};

document.addEventListener("keydown", event => {
  if (playView.hidden || state.won || event.altKey || event.ctrlKey || event.metaKey) return;
  const direction = directionKeys[event.key] || directionKeys[event.key.toLowerCase()];
  if (!direction) return;
  event.preventDefault();
  if (!event.repeat) tilt(direction);
});

glass.addEventListener("pointerdown", event => {
  if (event.button !== 0 || !event.isPrimary || state.won) return;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  glass.setPointerCapture(event.pointerId);
});

glass.addEventListener("pointerup", event => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  gesture = undefined;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
  const direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
  tilt(direction);
});
for (const type of ["pointercancel", "lostpointercapture"]) {
  glass.addEventListener(type, event => { if (gesture?.id === event.pointerId) gesture = undefined; });
}

shakeButton.addEventListener("click", () => {
  moveSnow(1, -.9);
  if (!reducedMotion.matches) {
    globe.classList.remove("shaking");
    void globe.offsetWidth;
    globe.classList.add("shaking");
  }
  notice.textContent = "Snow shaken.";
});

undoButton.addEventListener("click", () => {
  if (!history.length || state.won) return;
  ({ state, facing } = history.pop());
  clearHint();
  notice.textContent = "Move undone.";
  render();
  if (undoButton.disabled) directionButtons[0].focus({ preventScroll: true });
});

restartButton.addEventListener("click", () => {
  loadStage(stage);
  notice.textContent = "Stage restarted.";
});

hintButton.addEventListener("click", () => {
  const route = shortestRoute(board, state);
  hintedDirection = route?.[0];
  hasHint = Boolean(hintedDirection);
  notice.textContent = hintedDirection
    ? `Tilt ${hintedDirection}. ${route.length} ${route.length === 1 ? "move" : "moves"} left on the shortest route.`
    : "This route is stuck. Undo a move or restart the stage.";
  render();
});

advance.addEventListener("click", () => {
  if (stagesCleared === boardList.length) {
    stagesCleared = 0;
    stageMoves = [];
  }
  loadStage(stagesCleared);
  directionButtons[0].focus({ preventScroll: true });
});

loadStage(0);
