"use strict";

const GRID = 20;
const SCORE_KEY = "snake-garden-scores-v1";
const DEFAULT_SCORES = [
  { initials: "JDR", score: 111 }, { initials: "TCB", score: 31 },
  { initials: "JDR", score: 24 }, { initials: "RDR", score: 20 },
  { initials: "JDR", score: 19 }, { initials: "TRB", score: 15 },
  { initials: "JBJ", score: 15 }, { initials: "JDR", score: 15 },
  { initials: "RDR", score: 12 }, { initials: "JBJ", score: 11 },
];

const FOOD_TYPES = [
  { image: "food", points: 1, weight: 75, color: "#d7a85c" },
  { image: "apple", points: 2, weight: 13, color: "#d64a3a" },
  { image: "appleGreen", points: 3, weight: 8, color: "#91c94b" },
  { image: "egg", points: 4, weight: 4, color: "#f5cd58" },
];

const canvas = document.querySelector("#game-canvas");
const ctx = canvas.getContext("2d");
const ui = {
  menu: document.querySelector("#menu-screen"), pause: document.querySelector("#pause-screen"),
  gameOver: document.querySelector("#game-over-screen"), score: document.querySelector("#score"),
  best: document.querySelector("#best-score"), final: document.querySelector("#final-score"),
  mode: document.querySelector("#mode-label"), scores: document.querySelector("#high-scores"),
  initialsForm: document.querySelector("#initials-form"), initials: document.querySelector("#initials"),
  sound: document.querySelector("#sound-toggle"),
};

const images = {};
const imageSources = {
  grass: "assets/textures/grass03.png", head: "assets/textures/snake_head.png",
  body: "assets/textures/snake_body.png", food: "assets/textures/food.png",
  apple: "assets/textures/apple.png", appleGreen: "assets/textures/apple_green.png",
  egg: "assets/textures/easter_egg.png", poison: "assets/textures/poison.png",
};
for (const [name, source] of Object.entries(imageSources)) {
  images[name] = new Image();
  images[name].src = source;
}

const audio = {
  collision: new Audio("assets/audio/big_boom.mp3"),
  eats: ["yummy", "go", "go1", "go2", "go3"].map((name) => new Audio(`assets/audio/${name}.mp3`)),
  muted: false,
};

let state = "menu";
let boardSize = 600;
let moveDelay = 150;
let startingDelay = 150;
let progressive = false;
let snake = [];
let food = null;
let poisons = [];
let direction = { x: 1, y: 0 };
let queuedDirection = direction;
let score = 0;
let lastMove = 0;
let startAt = 0;
let animationId = 0;
let touchStart = null;
let scoreSaved = false;

function loadScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(SCORE_KEY));
    return Array.isArray(saved) ? saved : [...DEFAULT_SCORES];
  } catch { return [...DEFAULT_SCORES]; }
}

function saveScores(scores) {
  localStorage.setItem(SCORE_KEY, JSON.stringify(scores.slice(0, 10)));
}

function renderScores() {
  const scores = loadScores().sort((a, b) => b.score - a.score).slice(0, 10);
  ui.scores.innerHTML = "";
  scores.forEach((entry) => {
    const item = document.createElement("li");
    item.append(document.createTextNode(`${entry.initials || "---"} `));
    const value = document.createElement("span");
    value.textContent = entry.score;
    item.append(value);
    ui.scores.append(item);
  });
  ui.best.textContent = scores[0]?.score ?? 0;
}

function randomOpenCell() {
  const cells = boardSize / GRID;
  const occupied = new Set([...snake, ...poisons].map(({ x, y }) => `${x},${y}`));
  if (food) occupied.add(`${food.x},${food.y}`);
  const open = [];
  for (let y = 1; y < cells - 1; y += 1) {
    for (let x = 1; x < cells - 1; x += 1) {
      if (!occupied.has(`${x},${y}`)) open.push({ x, y });
    }
  }
  return open[Math.floor(Math.random() * open.length)] || null;
}

function chooseFood() {
  let roll = Math.random() * FOOD_TYPES.reduce((sum, item) => sum + item.weight, 0);
  return FOOD_TYPES.find((item) => (roll -= item.weight) <= 0) || FOOD_TYPES[0];
}

function placeFood() {
  food = null;
  const cell = randomOpenCell();
  food = cell ? { ...cell, ...chooseFood(), bornAt: performance.now() } : null;
}

function addPoison() {
  const cell = randomOpenCell();
  if (cell) poisons.push(cell);
}

function setOverlay(active) {
  [ui.menu, ui.pause, ui.gameOver].forEach((element) => element.classList.add("hidden"));
  if (active) active.classList.remove("hidden");
}

function startGame() {
  const sizeInput = document.querySelector('input[name="size"]:checked');
  const speedInput = document.querySelector('input[name="speed"]:checked');
  boardSize = Number(sizeInput?.value || boardSize);
  startingDelay = Number(speedInput?.value || startingDelay);
  moveDelay = startingDelay;
  progressive = Boolean(speedInput?.dataset.progressive !== undefined);
  canvas.width = boardSize;
  canvas.height = boardSize;
  const center = Math.floor((boardSize / GRID) / 2);
  snake = [{ x: center, y: center }, { x: center - 1, y: center }, { x: center - 2, y: center }];
  poisons = [];
  food = null;
  direction = { x: 1, y: 0 };
  queuedDirection = direction;
  score = 0;
  scoreSaved = false;
  ui.score.textContent = "0";
  ui.mode.textContent = `${sizeInput?.parentElement.textContent.trim() || "Medium"} · ${progressive ? "Progressive" : speedInput?.parentElement.textContent.trim() || "Medium"}`;
  placeFood();
  state = "playing";
  startAt = performance.now();
  lastMove = startAt;
  setOverlay(null);
  cancelAnimationFrame(animationId);
  animationId = requestAnimationFrame(loop);
}

function setDirection(x, y) {
  if (state !== "playing") return;
  if (x === -direction.x && y === -direction.y) return;
  queuedDirection = { x, y };
}

function play(sound) {
  if (audio.muted) return;
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

function finishGame() {
  state = "gameover";
  play(audio.collision);
  ui.final.textContent = score;
  const scores = loadScores();
  const qualifies = scores.length < 10 || score > Math.min(...scores.map((entry) => entry.score));
  ui.initialsForm.classList.toggle("hidden", !qualifies || score === 0);
  ui.initials.value = "";
  setOverlay(ui.gameOver);
  if (qualifies && score > 0) setTimeout(() => ui.initials.focus(), 100);
}

function step() {
  direction = queuedDirection;
  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
  const cells = boardSize / GRID;
  const wallHit = head.x <= 0 || head.y <= 0 || head.x >= cells - 1 || head.y >= cells - 1;
  const selfHit = snake.some((segment) => segment.x === head.x && segment.y === head.y);
  const poisonHit = poisons.some((item) => item.x === head.x && item.y === head.y);
  if (wallHit || selfHit || poisonHit) return finishGame();

  snake.unshift(head);
  if (food && head.x === food.x && head.y === food.y) {
    const points = food.points;
    const previousScore = score;
    score += points;
    ui.score.textContent = score;
    for (let index = 1; index < points; index += 1) snake.push({ ...snake[snake.length - 1] });
    play(audio.eats[Math.floor(Math.random() * audio.eats.length)]);
    food = null;
    if (Math.floor(score / 5) > Math.floor(previousScore / 5)) addPoison();
    placeFood();
    if (progressive) moveDelay = Math.max(45, moveDelay - 5);
  } else {
    snake.pop();
  }
}

function drawSprite(image, x, y, rotation = 0, scale = 0.9) {
  const size = GRID * scale;
  ctx.save();
  ctx.translate(x * GRID + GRID / 2, y * GRID + GRID / 2);
  ctx.rotate(rotation);
  if (image.complete && image.naturalWidth) ctx.drawImage(image, -size / 2, -size / 2, size, size);
  ctx.restore();
}

function draw(timestamp) {
  ctx.fillStyle = "#285d32";
  ctx.fillRect(0, 0, boardSize, boardSize);
  if (images.grass.complete && images.grass.naturalWidth) {
    const pattern = ctx.createPattern(images.grass, "repeat");
    if (pattern) { ctx.globalAlpha = 0.82; ctx.fillStyle = pattern; ctx.fillRect(0, 0, boardSize, boardSize); ctx.globalAlpha = 1; }
  }
  ctx.fillStyle = "rgba(0,0,0,.22)";
  ctx.fillRect(0, 0, boardSize, GRID);
  ctx.fillRect(0, boardSize - GRID, boardSize, GRID);
  ctx.fillRect(0, 0, GRID, boardSize);
  ctx.fillRect(boardSize - GRID, 0, GRID, boardSize);

  poisons.forEach((item) => drawSprite(images.poison, item.x, item.y));
  if (food) {
    const pulse = food.points === 4 ? 0.86 + Math.sin((timestamp - food.bornAt) / 140) * 0.1 : 0.9;
    drawSprite(images[food.image], food.x, food.y, 0, pulse);
  }
  snake.slice(1).reverse().forEach((segment) => drawSprite(images.body, segment.x, segment.y));
  const angle = direction.x === 1 ? 0 : direction.x === -1 ? Math.PI : direction.y === 1 ? Math.PI / 2 : -Math.PI / 2;
  drawSprite(images.head, snake[0].x, snake[0].y, angle);

  if (state === "playing" && timestamp - startAt < 1500) {
    ctx.fillStyle = "rgba(3,16,11,.48)";
    ctx.fillRect(0, 0, boardSize, boardSize);
    ctx.fillStyle = "#f5f0dc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${boardSize / 7}px system-ui`;
    ctx.fillText(String(Math.ceil((1500 - (timestamp - startAt)) / 500)), boardSize / 2, boardSize / 2);
  }
}

function loop(timestamp) {
  draw(timestamp);
  if (state !== "playing") return;
  if (timestamp - startAt >= 1500 && timestamp - lastMove >= moveDelay) {
    step();
    lastMove = timestamp;
  }
  if (state === "playing") animationId = requestAnimationFrame(loop);
}

function togglePause() {
  if (state === "playing") {
    state = "paused";
    setOverlay(ui.pause);
    draw(performance.now());
  } else if (state === "paused") {
    state = "playing";
    lastMove = performance.now();
    setOverlay(null);
    animationId = requestAnimationFrame(loop);
  }
}

document.querySelector("#start-button").addEventListener("click", startGame);
document.querySelector("#restart-button").addEventListener("click", startGame);
document.querySelector("#resume-button").addEventListener("click", togglePause);
document.querySelector("#mobile-pause").addEventListener("click", togglePause);
document.querySelector("#menu-button").addEventListener("click", () => { state = "menu"; setOverlay(ui.menu); });
document.querySelectorAll("[data-direction]").forEach((button) => button.addEventListener("click", () => {
  const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  setDirection(...directions[button.dataset.direction]);
}));

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const directions = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  if (directions[key]) { event.preventDefault(); setDirection(...directions[key]); }
  if ((key === "p" || key === " ") && !event.target.matches("input")) { event.preventDefault(); togglePause(); }
  if (key === "enter" && state === "menu") startGame();
});

canvas.addEventListener("pointerdown", (event) => { touchStart = { x: event.clientX, y: event.clientY }; });
canvas.addEventListener("pointerup", (event) => {
  if (!touchStart) return;
  const dx = event.clientX - touchStart.x;
  const dy = event.clientY - touchStart.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) setDirection(...(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]));
  touchStart = null;
});

ui.initials.addEventListener("input", () => { ui.initials.value = ui.initials.value.replace(/[^a-z]/gi, "").toUpperCase(); });
ui.initialsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (scoreSaved || !ui.initials.value) return;
  const scores = loadScores();
  scores.push({ initials: ui.initials.value.padEnd(3, "-"), score });
  scores.sort((a, b) => b.score - a.score);
  saveScores(scores);
  scoreSaved = true;
  ui.initialsForm.classList.add("hidden");
  renderScores();
});

ui.sound.addEventListener("click", () => {
  audio.muted = !audio.muted;
  ui.sound.textContent = audio.muted ? "Sound off" : "Sound on";
  ui.sound.setAttribute("aria-label", audio.muted ? "Turn sound on" : "Mute sound");
});

document.querySelector("#clear-scores").addEventListener("click", () => {
  localStorage.removeItem(SCORE_KEY);
  renderScores();
});

renderScores();
canvas.width = boardSize;
canvas.height = boardSize;
snake = [{ x: 15, y: 15 }, { x: 14, y: 15 }, { x: 13, y: 15 }];
placeFood();
draw(performance.now());
