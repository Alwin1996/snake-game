const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");

const scoreEl = document.querySelector("#score");
const bestEl = document.querySelector("#best");
const overlay = document.querySelector("#overlay");
const messageTitle = document.querySelector("#messageTitle");
const messageText = document.querySelector("#messageText");
const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");
const resetButton = document.querySelector("#resetButton");

const gridSize = 24;
const cellSize = canvas.width / gridSize;
const startSpeed = 145;
const minSpeed = 72;

const vectors = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

let snake;
let food;
let direction;
let nextDirection;
let score;
let best = Number(localStorage.getItem("snake-best-score") || 0);
let state;
let timer;
let speed;

bestEl.textContent = best;
resetGame();
draw();

function resetGame() {
  snake = [
    { x: 11, y: 12 },
    { x: 10, y: 12 },
    { x: 9, y: 12 },
  ];
  direction = vectors.right;
  nextDirection = vectors.right;
  score = 0;
  speed = startSpeed;
  state = "ready";
  food = placeFood();
  scoreEl.textContent = score;
  setOverlay("准备开始", "按空格或点击开始。方向键 / WASD 控制移动。");
  startButton.textContent = "开始";
  pauseButton.textContent = "暂停";
  clearTimer();
  draw();
}

function startGame() {
  if (state === "ended") {
    resetGame();
  }

  if (state === "playing") {
    return;
  }

  state = "playing";
  overlay.classList.remove("is-visible");
  startButton.textContent = "继续";
  pauseButton.textContent = "暂停";
  clearTimer();
  timer = window.setInterval(tick, speed);
}

function pauseGame() {
  if (state !== "playing") {
    return;
  }

  state = "paused";
  clearTimer();
  pauseButton.textContent = "继续";
  setOverlay("已暂停", "按空格或点击继续。");
}

function resumeGame() {
  if (state !== "paused") {
    return;
  }

  startGame();
}

function clearTimer() {
  if (timer) {
    window.clearInterval(timer);
    timer = undefined;
  }
}

function tick() {
  direction = nextDirection;
  const head = snake[0];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };
  const willGrow = nextHead.x === food.x && nextHead.y === food.y;

  if (isWallHit(nextHead) || isSnakeHit(nextHead, willGrow)) {
    endGame();
    return;
  }

  snake.unshift(nextHead);

  if (willGrow) {
    score += 10;
    scoreEl.textContent = score;
    best = Math.max(best, score);
    bestEl.textContent = best;
    localStorage.setItem("snake-best-score", String(best));
    food = placeFood();
    increaseSpeed();
  } else {
    snake.pop();
  }

  draw();
}

function increaseSpeed() {
  const newSpeed = Math.max(minSpeed, startSpeed - Math.floor(score / 40) * 12);

  if (newSpeed !== speed) {
    speed = newSpeed;
    clearTimer();
    timer = window.setInterval(tick, speed);
  }
}

function endGame() {
  state = "ended";
  clearTimer();
  setOverlay("游戏结束", `最终分数 ${score}。按回车或点击重开。`);
  startButton.textContent = "开始";
  pauseButton.textContent = "暂停";
}

function placeFood() {
  let candidate;

  do {
    candidate = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize),
    };
  } while (snake.some((part) => part.x === candidate.x && part.y === candidate.y));

  return candidate;
}

function isWallHit(position) {
  return position.x < 0 || position.x >= gridSize || position.y < 0 || position.y >= gridSize;
}

function isSnakeHit(position, willGrow) {
  const body = willGrow ? snake : snake.slice(0, -1);
  return body.some((part) => part.x === position.x && part.y === position.y);
}

function setOverlay(title, text) {
  messageTitle.textContent = title;
  messageText.textContent = text;
  overlay.classList.add("is-visible");
}

function draw() {
  ctx.fillStyle = "#101416";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawFood();
  drawSnake();
}

function drawGrid() {
  ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
  ctx.lineWidth = 1;

  for (let i = 1; i < gridSize; i += 1) {
    const line = i * cellSize;
    ctx.beginPath();
    ctx.moveTo(line, 0);
    ctx.lineTo(line, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, line);
    ctx.lineTo(canvas.width, line);
    ctx.stroke();
  }
}

function drawFood() {
  const padding = cellSize * 0.2;
  ctx.fillStyle = "#ff5a5f";
  ctx.beginPath();
  ctx.roundRect(
    food.x * cellSize + padding,
    food.y * cellSize + padding,
    cellSize - padding * 2,
    cellSize - padding * 2,
    7
  );
  ctx.fill();
}

function drawSnake() {
  snake.forEach((part, index) => {
    const padding = index === 0 ? cellSize * 0.08 : cellSize * 0.14;
    ctx.fillStyle = index === 0 ? "#d4f25c" : "#72d35f";
    ctx.beginPath();
    ctx.roundRect(
      part.x * cellSize + padding,
      part.y * cellSize + padding,
      cellSize - padding * 2,
      cellSize - padding * 2,
      index === 0 ? 8 : 6
    );
    ctx.fill();
  });
}

function changeDirection(name) {
  const candidate = vectors[name];

  if (!candidate || isOpposite(candidate, direction)) {
    return;
  }

  nextDirection = candidate;

  if (state === "ready") {
    startGame();
  }
}

function isOpposite(candidate, current) {
  return candidate.x + current.x === 0 && candidate.y + current.y === 0;
}

startButton.addEventListener("click", () => {
  if (state === "ended") {
    resetGame();
  }
  startGame();
});

pauseButton.addEventListener("click", () => {
  if (state === "paused") {
    resumeGame();
  } else {
    pauseGame();
  }
});

resetButton.addEventListener("click", resetGame);

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => changeDirection(button.dataset.direction));
});

window.addEventListener("keydown", (event) => {
  const keyMap = {
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
  };

  if (keyMap[event.code]) {
    event.preventDefault();
    changeDirection(keyMap[event.code]);
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();
    state === "playing" ? pauseGame() : startGame();
  }

  if (event.code === "Enter") {
    resetGame();
    startGame();
  }
});
