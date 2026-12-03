"use strict";

const FISH_COLORS = ["#ffe8a6", "#ffbd5b", "#ed7856", "#9febd8", "#489bb1", "#b85caa", "#f6eadb", "#18231e"];
const FISH_SIZE = 16;
const DEFAULT_FISH = [
  "................",
  "................",
  "................",
  ".......222......",
  "......21112.....",
  "22...21111122...",
  ".22.2110001112..",
  "..2221000107112.",
  "...2100011111112",
  "..2221111111112.",
  ".22.2211111122..",
  "22....222222....",
  "........22......",
  "................",
  "................",
  "................",
].join("").split("").map(cell => cell === "." ? null : Number(cell));

const sweaterPalettes = [
  { name: "Tinsel", body: "#993d42", cuffs: "#6e292c", stripe: "#f2c774", trim: "#325e4c" },
  { name: "Electric", body: "#6b357d", cuffs: "#43285e", stripe: "#e4f16e", trim: "#167b77" },
  { name: "Pickled", body: "#45744c", cuffs: "#234a35", stripe: "#fbe293", trim: "#8d387a" },
  { name: "Disco", body: "#ad426a", cuffs: "#6b2b58", stripe: "#ffb5a7", trim: "#195c76" },
  { name: "Synthetic", body: "#c55537", cuffs: "#783d5f", stripe: "#c5ffcf", trim: "#58509e" },
];
const sweaterPatterns = [
  { name: "Confetti", rows: ["......", "..++..", "..++..", "......"] },
  { name: "Fair Isle", rows: ["...+....", "..+++...", ".++.++..", "..+++...", "...+...."] },
  { name: "Zigzag", rows: ["++......", ".++...++", "..++..+.", "...+++.."] },
  { name: "Candy stripe", rows: ["++....", ".++...", "..++..", "...++."] },
];
const sweaterMotifs = [
  { name: "Emergency", label: "snowflake", rows: ["....+....", "....+....", "..+.+.+..", "...+++...", "+++++++++", "...+++...", "..+.+.+..", "....+....", "....+...."] },
  { name: "Sardine", rows: [".....+++...", "+...+++++..", "++.+**.+*+.", ".+++****+++", "++.+*****+.", "+...+++++..", ".....+++..."] },
  { name: "Pizza Tree", rows: ["....+....", "...+*+...", "...+++...", "..++*++..", "..+++++..", ".+*+++++.", ".+++++*+.", "+++++++++", "....+...."] },
  { name: "Disco Snail", rows: ["..+++...+.", ".+***+...+", "+**+**+..+", "+*+*+*+.++", "+**++*+.+*", ".+***+++++", "..++++++++", "..+++++++."] },
  { name: "Prancing Prawn", rows: ["..+++++.#..", ".+*****+..#", "+****+*.##.", "+****+*#...", ".+****+....", "..+****+...", "....+++.+..", "......++++."] },
];

function sweaterDesign(paletteIndex, patternIndex, motifIndex) {
  const palette = sweaterPalettes[paletteIndex];
  const pattern = sweaterPatterns[patternIndex];
  const motif = sweaterMotifs[motifIndex];
  return {
    ...palette,
    name: `${palette.name} ${motif.name}`,
    pattern,
    motif,
    paletteIndex,
    patternIndex,
    motifIndex,
  };
}

function differentIndex(length, current) {
  const next = Math.floor(Math.random() * (length - 1));
  return next < current ? next : next + 1;
}

function rollSweater(previous) {
  return sweaterDesign(
    differentIndex(sweaterPalettes.length, previous.paletteIndex),
    differentIndex(sweaterPatterns.length, previous.patternIndex),
    differentIndex(sweaterMotifs.length, previous.motifIndex),
  );
}

const DEFAULT_SWEATER = sweaterDesign(0, 0, 0);

function drawFish(canvas, pixels, facing = 1) {
  const context = canvas.getContext("2d");
  context.setTransform(canvas.width / FISH_SIZE, 0, 0, canvas.height / FISH_SIZE, 0, 0);
  context.clearRect(0, 0, FISH_SIZE, FISH_SIZE);
  pixels.forEach((color, index) => {
    if (color === null) return;
    const column = index % FISH_SIZE;
    const x = facing === 1 ? column : FISH_SIZE - 1 - column;
    const y = Math.floor(index / FISH_SIZE);
    context.fillStyle = FISH_COLORS[color];
    context.fillRect(x, y, 1, 1);
  });
}

function drawSweater(canvas, design, buttons = 0) {
  const ctx = canvas.getContext("2d");
  ctx.setTransform(canvas.width / 112, 0, 0, canvas.height / 86, 0, 0);
  ctx.clearRect(0, 0, 112, 86);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(39, 7);
  ctx.lineTo(47, 7);
  ctx.quadraticCurveTo(56, 22, 65, 7);
  ctx.lineTo(73, 7);
  ctx.lineTo(91, 13);
  ctx.lineTo(109, 58);
  ctx.lineTo(91, 66);
  ctx.lineTo(80, 46);
  ctx.lineTo(82, 79);
  ctx.quadraticCurveTo(55, 85, 30, 79);
  ctx.lineTo(32, 46);
  ctx.lineTo(21, 66);
  ctx.lineTo(3, 58);
  ctx.lineTo(21, 13);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = design.body;
  ctx.fillRect(0, 0, 112, 86);
  ctx.fillStyle = design.trim;
  ctx.fillRect(0, 24, 112, 12);
  ctx.fillRect(0, 57, 112, 11);
  const bandSize = 2.2;
  const bandPitch = design.pattern.rows[0].length * bandSize;
  for (let x = 1; x < 112; x += bandPitch) {
    drawKnitPixels(ctx, design.pattern.rows, x, 24.5, bandSize, design);
    drawKnitPixels(ctx, design.pattern.rows, x, 57, bandSize, design);
  }
  const motifSize = 2.2;
  const motifWidth = design.motif.rows[0].length * motifSize;
  const motifHeight = design.motif.rows.length * motifSize;
  drawKnitPixels(ctx, design.motif.rows, 54 - motifWidth / 2, 46.5 - motifHeight / 2, motifSize, design);
  ctx.fillStyle = design.cuffs;
  ctx.fillRect(0, 72, 112, 13);
  ctx.fillRect(0, 53, 24, 20);
  ctx.fillRect(88, 53, 24, 20);
  ctx.strokeStyle = design.cuffs;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(47, 8);
  ctx.quadraticCurveTo(56, 23, 65, 8);
  ctx.stroke();

  ctx.strokeStyle = "#fff4d42b";
  ctx.lineWidth = .55;
  ctx.beginPath();
  for (let y = 0; y < 86; y += 3) {
    for (let x = 0; x < 112; x += 3) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + 1.5, y + 2.4);
      ctx.lineTo(x + 3, y);
    }
  }
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = design.stripe;
  for (let i = 0; i < buttons; i += 1) {
    ctx.beginPath();
    ctx.arc(70, 40 + i * 7, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKnitPixels(ctx, rows, left, top, size, design) {
  const thread = { "+": design.stripe, "*": design.trim, "#": "#ffefcb" };
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      const color = thread[row[x]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(left + x * size, top + y * size, size, size);
    }
  });
}

function makeSnow(canvas, reducedMotion) {
  const context = canvas.getContext("2d");
  const flakes = [];
  let velocityX = 0;
  let velocityY = 0;
  let previousTime = 0;

  function flake() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: .7 + Math.random() * 2,
      drift: .12 + Math.random() * .6,
    };
  }

  function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (const { x, y, size } of flakes) {
      context.fillStyle = size < 1.5 ? "#ffffff75" : "#fff7ddba";
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();
    }
  }

  function loop(now) {
    const frame = Math.min(2, (now - previousTime) / 16.67);
    previousTime = now;
    if (!reducedMotion.matches && canvas.offsetWidth > 0) {
      for (const flake of flakes) {
        flake.x = (flake.x + (flake.drift + velocityX) * frame + canvas.width) % canvas.width;
        flake.y = (flake.y + (flake.drift + velocityY) * frame + canvas.height) % canvas.height;
      }
      velocityX *= .94 ** frame;
      velocityY *= .94 ** frame;
      draw();
    }
    requestAnimationFrame(loop);
  }

  for (let i = 0; i < 75; i += 1) flakes.push(flake());
  draw();
  requestAnimationFrame(loop);

  return (dx, dy) => {
    if (reducedMotion.matches) {
      for (let i = 0; i < flakes.length; i += 1) flakes[i] = flake();
      draw();
      return;
    }
    velocityX = dx * 11;
    velocityY = dy * 11;
  };
}
