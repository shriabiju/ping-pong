/* =============================================
   DYNAMIC PING PONG — game.js
   ============================================= */

(function () {
  'use strict';

  // ── Canvas setup ──────────────────────────────
  const canvas  = document.getElementById('game-canvas');
  const ctx     = canvas.getContext('2d');
  const LOGICAL = { W: 900, H: 506 }; // 16:9 logical resolution

  function resizeCanvas() {
    const wrapper = canvas.parentElement;
    canvas.width  = wrapper.clientWidth;
    canvas.height = wrapper.clientHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', () => { resizeCanvas(); draw(); });

  // ── Constants ─────────────────────────────────
  const PADDLE = { W: 14, H: 90, MARGIN: 22 };
  const BALL_R = 9;
  const WIN_SCORE = 7;

  const DIFFICULTIES = {
    easy:   { ballSpeed: 5,  paddleSpeed: 6 },
    medium: { ballSpeed: 7.5, paddleSpeed: 7 },
    hard:   { ballSpeed: 11, paddleSpeed: 8.5 },
  };

  // ── State ─────────────────────────────────────
  let difficulty  = 'easy';
  let running     = false;
  let gameOver    = false;
  let animId      = null;
  let keys        = {};
  let particles   = [];

  const p1 = { y: 0.5, score: 0, dy: 0 }; // y as 0-1 fraction
  const p2 = { y: 0.5, score: 0, dy: 0 };
  const ball = { x: 0.5, y: 0.5, vx: 0, vy: 0 };

  // ── Coordinate helpers (logical <-> canvas) ───
  function sx(lx) { return (lx / LOGICAL.W) * canvas.width; }
  function sy(ly) { return (ly / LOGICAL.H) * canvas.height; }
  function sw(lw) { return (lw / LOGICAL.W) * canvas.width; }
  function sh(lh) { return (lh / LOGICAL.H) * canvas.height; }

  // ── Ball reset ────────────────────────────────
  function resetBall(dir) {
    ball.x = 0.5; ball.y = 0.5;
    const cfg   = DIFFICULTIES[difficulty];
    const angle = (Math.random() * 50 - 25) * (Math.PI / 180);
    const d     = dir || (Math.random() < 0.5 ? 1 : -1);
    ball.vx = d * cfg.ballSpeed * Math.cos(angle);
    ball.vy = cfg.ballSpeed * Math.sin(angle);
  }

  // ── Particles ─────────────────────────────────
  function spawnParticles(lx, ly, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      particles.push({
        x: lx, y: ly,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color,
      });
    }
  }

  function updateParticles() {
    particles = particles.filter(p => {
      p.x   += p.vx * (LOGICAL.W / 900);
      p.y   += p.vy * (LOGICAL.H / 506);
      p.vx  *= 0.88;
      p.vy  *= 0.88;
      p.life -= 0.055;
      return p.life > 0;
    });
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = p.life * p.life;
      ctx.fillStyle   = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur  = 6;
      ctx.beginPath();
      ctx.arc(sx(p.x), sy(p.y), sw(3) * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ── Update ────────────────────────────────────
  function update() {
    if (!running || gameOver) return;

    const cfg        = DIFFICULTIES[difficulty];
    const pSpeed     = cfg.paddleSpeed / LOGICAL.H;
    const paddleHalf = (PADDLE.H / 2) / LOGICAL.H;
    const pHalfH     = paddleHalf;

    // Player 1 input (W / S)
    if (keys['w'] || keys['W']) p1.y = Math.max(pHalfH, p1.y - pSpeed);
    if (keys['s'] || keys['S']) p1.y = Math.min(1 - pHalfH, p1.y + pSpeed);

    // Player 2 input (ArrowUp / ArrowDown)
    if (keys['ArrowUp'])   p2.y = Math.max(pHalfH, p2.y - pSpeed);
    if (keys['ArrowDown']) p2.y = Math.min(1 - pHalfH, p2.y + pSpeed);

    // Move ball
    const bvx = ball.vx / LOGICAL.W;
    const bvy = ball.vy / LOGICAL.H;
    ball.x += bvx;
    ball.y += bvy;

    const ballRx = BALL_R / LOGICAL.W;
    const ballRy = BALL_R / LOGICAL.H;

    // Wall bounce (top / bottom)
    if (ball.y - ballRy <= 0) {
      ball.y  = ballRy;
      ball.vy = Math.abs(ball.vy);
      spawnParticles(ball.x, 0, '#2d8fc8', 8);
    }
    if (ball.y + ballRy >= 1) {
      ball.y  = 1 - ballRy;
      ball.vy = -Math.abs(ball.vy);
      spawnParticles(ball.x, 1, '#2d8fc8', 8);
    }

    // Paddle collision helpers
    const p1x  = PADDLE.MARGIN / LOGICAL.W;
    const p2x  = (LOGICAL.W - PADDLE.MARGIN - PADDLE.W) / LOGICAL.W;
    const pw   = PADDLE.W  / LOGICAL.W;
    const ph   = PADDLE.H  / LOGICAL.H;

    // P1 paddle hit
    if (
      ball.x - ballRx <= p1x + pw &&
      ball.x - ballRx >= p1x &&
      ball.y >= p1.y - ph / 2 &&
      ball.y <= p1.y + ph / 2
    ) {
      ball.x = p1x + pw + ballRx;
      const rel   = (ball.y - p1.y) / (ph / 2);
      const angle = rel * 55 * (Math.PI / 180);
      const spd   = Math.sqrt(ball.vx ** 2 + ball.vy ** 2) + 0.25;
      ball.vx =  Math.abs(Math.cos(angle) * spd);
      ball.vy =  Math.sin(angle) * spd;
      spawnParticles(ball.x * LOGICAL.W, ball.y * LOGICAL.H, '#00e5c0');
    }

    // P2 paddle hit
    if (
      ball.x + ballRx >= p2x &&
      ball.x + ballRx <= p2x + pw &&
      ball.y >= p2.y - ph / 2 &&
      ball.y <= p2.y + ph / 2
    ) {
      ball.x = p2x - ballRx;
      const rel   = (ball.y - p2.y) / (ph / 2);
      const angle = rel * 55 * (Math.PI / 180);
      const spd   = Math.sqrt(ball.vx ** 2 + ball.vy ** 2) + 0.25;
      ball.vx = -Math.abs(Math.cos(angle) * spd);
      ball.vy =  Math.sin(angle) * spd;
      spawnParticles(ball.x * LOGICAL.W, ball.y * LOGICAL.H, '#00e5c0');
    }

    // Score point
    if (ball.x < 0) {
      p2.score++;
      updateScore();
      if (p2.score >= WIN_SCORE) { endGame(2); return; }
      resetBall(1);
    }
    if (ball.x > 1) {
      p1.score++;
      updateScore();
      if (p1.score >= WIN_SCORE) { endGame(1); return; }
      resetBall(-1);
    }

    updateParticles();
  }

  // ── Draw ──────────────────────────────────────
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background
    ctx.fillStyle = '#04090f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Center circle
    ctx.save();
    ctx.strokeStyle = '#0f2d47';
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, sw(60), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Center line
    ctx.save();
    ctx.strokeStyle = '#0f2d47';
    ctx.lineWidth   = 1;
    ctx.setLineDash([sw(12), sw(16)]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    drawParticles();
    drawPaddles();
    drawBall();
  }

  function drawPaddles() {
    const p1x = sx(PADDLE.MARGIN);
    const p2x = sx(LOGICAL.W - PADDLE.MARGIN - PADDLE.W);
    const pw  = sw(PADDLE.W);
    const ph  = sh(PADDLE.H);

    drawPaddle(p1x, sy(p1.y * LOGICAL.H) - ph / 2, pw, ph, '#00e5c0');
    drawPaddle(p2x, sy(p2.y * LOGICAL.H) - ph / 2, pw, ph, '#1a7fc4');
  }

  function drawPaddle(x, y, w, h, glowColor) {
    ctx.save();
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#1a6fa0');
    grad.addColorStop(1, '#071e2e');
    ctx.fillStyle   = grad;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur  = 16;
    ctx.beginPath();
    roundRect(ctx, x, y, w, h, 4);
    ctx.fill();
    ctx.strokeStyle = '#2d6a96';
    ctx.lineWidth   = 0.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawBall() {
    const bx = sx(ball.x * LOGICAL.W);
    const by = sy(ball.y * LOGICAL.H);
    const br = sw(BALL_R);

    // Trail
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle   = '#00e5c0';
    ctx.beginPath();
    ctx.arc(bx - sw(ball.vx * 2), by - sh(ball.vy * 2), br * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ball
    ctx.save();
    ctx.shadowColor = '#00e5c0';
    ctx.shadowBlur  = 24;
    ctx.fillStyle   = '#00e5c0';
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();

    // Highlight
    ctx.shadowBlur  = 0;
    ctx.fillStyle   = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // polyfill roundRect for older browsers
  function roundRect(c, x, y, w, h, r) {
    if (c.roundRect) {
      c.roundRect(x, y, w, h, r);
    } else {
      c.moveTo(x + r, y);
      c.lineTo(x + w - r, y);
      c.quadraticCurveTo(x + w, y, x + w, y + r);
      c.lineTo(x + w, y + h - r);
      c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      c.lineTo(x + r, y + h);
      c.quadraticCurveTo(x, y + h, x, y + h - r);
      c.lineTo(x, y + r);
      c.quadraticCurveTo(x, y, x + r, y);
      c.closePath();
    }
  }

  // ── Game loop ─────────────────────────────────
  function loop() {
    update();
    draw();
    if (running && !gameOver) {
      animId = requestAnimationFrame(loop);
    }
  }

  // ── Score / status UI ─────────────────────────
  function updateScore() {
    const fmt = n => String(n).padStart(2, '0');
    document.getElementById('s1').textContent = fmt(p1.score);
    document.getElementById('s2').textContent = fmt(p2.score);

    // Flash the scoring player
    const side = ball.x < 0 ? 's2' : 's1';
    const el   = document.getElementById(side);
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 300);
  }

  function setStatus(text) {
    document.getElementById('game-status').textContent = text;
  }

  function endGame(winner) {
    running  = false;
    gameOver = true;
    const msg = document.getElementById('win-message');
    msg.textContent = `PLAYER ${winner} WINS!`;
    msg.classList.remove('hidden');
    setStatus('GAME OVER');
    showOverlay(`PLAYER ${winner}\nWINS!`, 'Play Again', true);
  }

  // ── Overlay ───────────────────────────────────
  function showOverlay(title, btnText, isRestart = false) {
    const overlay = document.getElementById('overlay');
    const t = overlay.querySelector('.overlay-title');
    const b = overlay.querySelector('#start-overlay-btn');
    t.textContent = title;
    b.textContent = btnText;
    overlay.classList.add('visible');
    b.onclick = isRestart ? resetGame : startGame;
  }

  function hideOverlay() {
    document.getElementById('overlay').classList.remove('visible');
  }

  // ── Start / pause / reset ─────────────────────
  function startGame() {
    hideOverlay();
    p1.y = 0.5; p2.y = 0.5;
    resetBall();
    running  = true;
    gameOver = false;
    setStatus('PLAYING');
    document.getElementById('btn-toggle').textContent = '❚❚ Pause';
    document.getElementById('win-message').classList.add('hidden');
    if (animId) cancelAnimationFrame(animId);
    loop();
  }

  function togglePause() {
    if (gameOver) return;
    running = !running;
    if (running) {
      setStatus('PLAYING');
      document.getElementById('btn-toggle').textContent = '❚❚ Pause';
      loop();
    } else {
      setStatus('PAUSED');
      document.getElementById('btn-toggle').textContent = '▶ Resume';
    }
  }

  function resetGame() {
    if (animId) cancelAnimationFrame(animId);
    running  = false;
    gameOver = false;
    p1.score = 0; p2.score = 0;
    p1.y = 0.5;  p2.y = 0.5;
    particles = [];
    updateScore();
    document.getElementById('win-message').classList.add('hidden');
    document.getElementById('btn-toggle').textContent = '▶ Start';
    setStatus('PRESS SPACE');
    resetBall();
    draw();
    showOverlay('DYNAMIC\nPING PONG', 'START GAME', false);
  }

  // ── Input ─────────────────────────────────────
  window.addEventListener('keydown', e => {
    keys[e.key] = true;
    if (e.key === ' ') {
      e.preventDefault();
      if (!running && !gameOver) startGame();
      else togglePause();
    }
    if (['ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
  });

  window.addEventListener('keyup', e => { keys[e.key] = false; });

  // ── Difficulty buttons ─────────────────────────
  document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      difficulty = btn.dataset.diff;
      if (!running) resetBall();
    });
  });

  // ── Control bar buttons ───────────────────────
  document.getElementById('btn-toggle').addEventListener('click', () => {
    if (!running && !gameOver) startGame();
    else togglePause();
  });

  document.getElementById('btn-reset').addEventListener('click', resetGame);

  // ── Overlay start button (initial) ───────────
  document.getElementById('start-overlay-btn').addEventListener('click', startGame);

  // ── Init ──────────────────────────────────────
  p1.y = 0.5; p2.y = 0.5;
  resetBall();
  draw();

})();