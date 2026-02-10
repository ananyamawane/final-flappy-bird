const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const crashScreen = document.getElementById("crash-screen");
const finalScreen = document.getElementById("final-screen");

// ---------------- GAME VARIABLES ----------------
let gravity = 0.6;
let lift = -10;
let velocity = 0;

let charX = canvas.width * 0.25;
let charY = canvas.height / 2;
let charSize = 42;

let pipes = [];
let pipeWidth = 80;
let gap = 260;
let speed = 3;

let passed = 0;
const MAX_PIPES = 10;

let running = false;

// ---------------- CHARACTER IMAGE ----------------
const character = new Image();
character.src = "character.svg";

// IMPORTANT: start game ONLY after image loads
character.onload = () => {
  resetGame();
  loop();
};

// ---------------- INPUT ----------------
function flap() {
  if (!running) return;
  velocity = lift;
}

window.addEventListener("mousedown", flap);
window.addEventListener("touchstart", flap);
window.addEventListener("keydown", e => {
  if (e.code === "Space") flap();
});

// ---------------- PIPES ----------------
function addPipe() {
  const topHeight = Math.random() * (canvas.height - gap - 200) + 80;
  pipes.push({
    x: canvas.width,
    top: topHeight,
    bottom: canvas.height - topHeight - gap,
    passed: false
  });
}

// ---------------- MAIN LOOP ----------------
function loop() {
  if (!running) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  velocity += gravity;
  charY += velocity;

  // draw character
  ctx.drawImage(character, charX, charY, charSize, charSize);

  for (let i = pipes.length - 1; i >= 0; i--) {
    const p = pipes[i];
    p.x -= speed;

    ctx.fillStyle = "#ff5fa2";
    ctx.fillRect(p.x, 0, pipeWidth, p.top);
    ctx.fillRect(p.x, canvas.height - p.bottom, pipeWidth, p.bottom);

    // collision
    if (
      charX + charSize > p.x &&
      charX < p.x + pipeWidth &&
      (charY < p.top || charY + charSize > canvas.height - p.bottom)
    ) {
      crash();
      return;
    }

    // passed pipe
    if (!p.passed && p.x + pipeWidth < charX) {
      p.passed = true;
      passed++;

      if (passed === MAX_PIPES) {
        win();
        return;
      }
    }

    if (p.x + pipeWidth < 0) {
      pipes.splice(i, 1);
      addPipe();
    }
  }

  // ground / ceiling crash
  if (charY < 0 || charY + charSize > canvas.height) {
    crash();
    return;
  }

  // score
  ctx.fillStyle = "#000";
  ctx.font = "16px monospace";
  ctx.fillText(`Obstacle ${passed} / ${MAX_PIPES}`, 20, 30);

  requestAnimationFrame(loop);
}

// ---------------- STATES ----------------
function crash() {
  running = false;
  crashScreen.style.display = "flex";
}

function win() {
  running = false;
  canvas.style.display = "none";
  finalScreen.style.display = "flex";
}

function resetGame() {
  pipes = [];
  passed = 0;
  velocity = 0;
  charY = canvas.height / 2;

  crashScreen.style.display = "none";
  finalScreen.style.display = "none";
  canvas.style.display = "block";

  running = true;
  addPipe();
}

// ---------------- BUTTONS ----------------
function restartGame() {
  resetGame();
  loop();
}

function celebrate() {
  alert("YAY 💖");
}
