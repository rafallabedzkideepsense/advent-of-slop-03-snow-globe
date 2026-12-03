"use strict";

const screenLinks = [...document.querySelectorAll("[data-screen]")];

function showScreen(id) {
  for (const link of screenLinks) {
    const active = link.dataset.screen === id;
    document.getElementById(link.dataset.screen).hidden = !active;
    link.setAttribute("aria-pressed", String(active));
  }
}

for (const link of screenLinks) {
  link.addEventListener("click", () => showScreen(link.dataset.screen));
}

const studioKnit = document.querySelector("#studio-knit");
const designName = document.querySelector("#design-name");
const designDescription = document.querySelector("#design-description");

function renderStudioSweater() {
  designName.textContent = currentSweater.name;
  designDescription.textContent = `${currentSweater.pattern.name} knit meets a ${currentSweater.motif.label || currentSweater.motif.name.toLowerCase()} motif.`;
  studioKnit.setAttribute("aria-label", currentSweater.name);
  drawSweater(studioKnit, currentSweater);
}

document.querySelector("#roll-knit").addEventListener("click", () => {
  currentSweater = rollSweater(currentSweater);
  renderStudioSweater();
  render();
});

document.querySelector("#play-knit").addEventListener("click", () => {
  showScreen("play-view");
  screenLinks[0].focus();
});

renderStudioSweater();

const colorNames = ["Vanilla", "Gold", "Coral", "Turquoise", "Lake blue", "Orchid", "Snow", "Ink"];
const drawingCanvas = document.querySelector("#draft");
const drawingFrame = document.querySelector("#drawing-frame");
const addFishButton = document.querySelector("#add-fish");
const clearDraftButton = document.querySelector("#clear-draft");
const paletteElement = document.querySelector("#fish-palette");
const eraserButton = document.querySelector("#eraser");
const tankFish = document.querySelector("#tank-fish");
const choices = document.querySelector("#fish-choices");
const fishStatus = document.querySelector("#fish-status");
const draftPixels = Array(FISH_SIZE ** 2).fill(null);
const fishCollection = [];
let brushColor = 3;
let cursor = { x: 7, y: 7 };
let drawingPointer;
let previousPoint;

function renderDraft() {
  drawFish(drawingCanvas, draftPixels);
  const empty = draftPixels.every(pixel => pixel === null);
  addFishButton.disabled = empty;
  clearDraftButton.disabled = empty;
  drawingFrame.style.setProperty("--cursor-x", cursor.x);
  drawingFrame.style.setProperty("--cursor-y", cursor.y);
}

function paintLine(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
  for (let step = 0; step <= steps; step += 1) {
    const x = Math.round(from.x + dx * step / steps);
    const y = Math.round(from.y + dy * step / steps);
    draftPixels[y * FISH_SIZE + x] = brushColor;
  }
  cursor = to;
  renderDraft();
}

function canvasPoint(event) {
  const rect = drawingCanvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left) / rect.width * FISH_SIZE);
  const y = Math.floor((event.clientY - rect.top) / rect.height * FISH_SIZE);
  if (x < 0 || y < 0 || x >= FISH_SIZE || y >= FISH_SIZE) return null;
  return { x, y };
}

drawingCanvas.addEventListener("pointerdown", event => {
  if (event.button !== 0 || !event.isPrimary) return;
  const point = canvasPoint(event);
  if (!point) return;
  drawingPointer = event.pointerId;
  previousPoint = point;
  drawingCanvas.setPointerCapture(event.pointerId);
  paintLine(point, point);
});

drawingCanvas.addEventListener("pointermove", event => {
  if (event.pointerId !== drawingPointer) return;
  const point = canvasPoint(event);
  if (point) paintLine(previousPoint || point, point);
  previousPoint = point;
});

for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  drawingCanvas.addEventListener(type, event => {
    if (event.pointerId !== drawingPointer) return;
    drawingPointer = undefined;
    previousPoint = undefined;
  });
}

drawingCanvas.addEventListener("keydown", event => {
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    paintLine(cursor, cursor);
    return;
  }
  const direction = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }[event.key];
  if (!direction) return;
  event.preventDefault();
  const [dx, dy] = DIRECTIONS[direction];
  cursor = {
    x: Math.max(0, Math.min(FISH_SIZE - 1, cursor.x + dx)),
    y: Math.max(0, Math.min(FISH_SIZE - 1, cursor.y + dy)),
  };
  renderDraft();
});

const colorButtons = FISH_COLORS.map((color, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "swatch";
  button.style.setProperty("--swatch", color);
  button.title = colorNames[index];
  button.setAttribute("aria-label", colorNames[index]);
  button.addEventListener("click", () => selectBrush(index));
  paletteElement.append(button);
  return button;
});

function selectBrush(color) {
  brushColor = color;
  colorButtons.forEach((button, index) => button.setAttribute("aria-pressed", String(color === index)));
  eraserButton.setAttribute("aria-pressed", String(color === null));
}

eraserButton.addEventListener("click", () => selectBrush(null));
clearDraftButton.addEventListener("click", () => {
  draftPixels.fill(null);
  renderDraft();
  drawingCanvas.focus();
});
document.querySelector("#starter-fish").addEventListener("click", () => {
  DEFAULT_FISH.forEach((pixel, index) => { draftPixels[index] = pixel; });
  renderDraft();
  drawingCanvas.focus();
});

function chooseFish(fish) {
  fishCollection.forEach(item => item.choice.setAttribute("aria-pressed", String(item === fish)));
  currentFish = fish.pixels;
  render();
}

function fishThumbnail(pixels) {
  const canvas = document.createElement("canvas");
  canvas.width = FISH_SIZE;
  canvas.height = FISH_SIZE;
  canvas.setAttribute("aria-hidden", "true");
  drawFish(canvas, pixels);
  return canvas;
}

function addFish(name, pixels) {
  const index = fishCollection.length;
  const swimmer = document.createElement("span");
  swimmer.className = "swimmer";
  swimmer.style.setProperty("--lane", `${17 + (index * 23) % 54}%`);
  swimmer.style.setProperty("--resting-x", `${11 + (index * 32) % 70}%`);
  swimmer.style.setProperty("--duration", `${13 + (index % 4) * 2.4}s`);
  swimmer.style.setProperty("--delay", `${-2.8 * (index + 1)}s`);
  swimmer.append(fishThumbnail(pixels));
  tankFish.append(swimmer);

  const choice = document.createElement("button");
  choice.type = "button";
  choice.className = "fish-choice";
  choice.append(fishThumbnail(pixels), name);
  choices.append(choice);
  const fish = { choice, pixels };
  fishCollection.push(fish);
  choice.addEventListener("click", () => {
    chooseFish(fish);
    fishStatus.textContent = `${name} is selected for the puzzle.`;
  });
  return fish;
}

addFishButton.addEventListener("click", () => {
  const name = `Sketch ${fishCollection.length}`;
  const fish = addFish(name, draftPixels.slice());
  chooseFish(fish);
  draftPixels.fill(null);
  renderDraft();
  fishStatus.textContent = `${name} is swimming and ready to play.`;
  fish.choice.focus({ preventScroll: true });
  tankFish.closest(".tank").scrollIntoView({ block: "nearest" });
});

chooseFish(addFish("Goldie", DEFAULT_FISH));
selectBrush(brushColor);
renderDraft();
