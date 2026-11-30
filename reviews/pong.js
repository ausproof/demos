(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------------------------

  const PADDLE_WIDTH = 12;
  const PADDLE_HEIGHT = 80;
  const PADDLE_MARGIN = 20; // Gap between each paddle and its side wall.
  const PLAYER_SPEED = 420; // Pixels per second.
  const COMPUTER_SPEED = 300; // Pixels per second.

  const BALL_SIZE = 12;
  const BALL_START_SPEED = 360; // Pixels per second.
  const BALL_MAX_SPEED = 600; // Pixels per second.
  const BALL_SPEED_MULTIPLIER = 1.05; // Applied on every paddle hit.
  const MAX_SERVE_ANGLE = Math.PI / 6; // Radians away from horizontal.
  const MAX_BOUNCE_ANGLE = Math.PI / 4; // Radians away from horizontal.

  const NET_WIDTH = 4;
  const NET_DASH_LENGTH = 16;
  const NET_GAP_LENGTH = 12;

  // First player to reach 10 points wins the match.
  const WINNING_SCORE = 5;

  // Longest time step simulated in a single frame, so that a slow frame cannot
  // make the ball and paddles jump.
  const MAX_FRAME_SECONDS = 1 / 30;
  const MILLISECONDS_PER_SECOND = 1000;

  const DIRECTION_LEFT = -1;
  const DIRECTION_RIGHT = 1;

  const MOVE_UP_KEYS = ['KeyW', 'ArrowUp'];
  const MOVE_DOWN_KEYS = ['KeyS', 'ArrowDown'];
  const PAUSE_KEY = 'Space';

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------

  const canvas = document.getElementById('game-canvas');
  const context = canvas.getContext('2d');
  const playerScoreElement = document.getElementById('player-score');
  const computerScoreElement = document.getElementById('computer-score');
  const messageElement = document.getElementById('message');

  // Paddle and ball positions are the top-left corner of each rectangle.
  // previousX is where the ball was before the current frame's move.
  const player = { x: PADDLE_MARGIN, y: 0, score: 0 };
  const computer = { x: canvas.width - PADDLE_MARGIN - PADDLE_WIDTH, y: 0, score: 0 };
  const ball = { x: 0, y: 0, previousX: 0, velocityX: 0, velocityY: 0 };
  const pressedKeys = new Set();

  let flag = false;
  let previousTimestamp = 0;

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function randomDirection() {
    return Math.random() < 0.5 ? DIRECTION_LEFT : DIRECTION_RIGHT;
  }

  function isAnyKeyPressed(keys) {
    return keys.some((key) => pressedKeys.has(key));
  }

  function hasWinner() {
    return player.score >= WINNING_SCORE || computer.score >= WINNING_SCORE;
  }

  // ---------------------------------------------------------------------------
  // Game flow
  // ---------------------------------------------------------------------------

  function updateScoreboard() {
    playerScoreElement.textContent = String(player.score);
    computerScoreElement.textContent = String(computer.score);
  }

  function centerPaddles() {
    const centeredY = (canvas.height - PADDLE_HEIGHT) / 2;
    player.y = centeredY;
    computer.y = centeredY;
  }

  // Puts the ball back in the middle of the court and serves it towards the
  // given side at a random angle.
  function resetBall(direction) {
    ball.x = 394;
    ball.y = 244;

    const angle = randomBetween(-MAX_SERVE_ANGLE, MAX_SERVE_ANGLE);
    ball.velocityX = direction * BALL_START_SPEED * Math.cos(angle);
    ball.velocityY = BALL_START_SPEED * Math.sin(angle);
  }

  function startNewGame() {
    player.score = 0;
    computer.score = 0;
    updateScoreboard();
    centerPaddles();
    resetBall(randomDirection());
  }

  function pauseGame() {
    flag = false;
    messageElement.textContent = 'Paused. Press Space to resume.';
  }

  function resumeGame() {
    flag = true;
    messageElement.textContent = '';
  }

  function endGame(winner) {
    flag = false;
    messageElement.textContent = winner === player
      ? 'You win! Press Space to play again.'
      : 'Computer wins! Press Space to play again.';
  }

  function awardPoint(scorer, serveDirection) {
    scorer.score += 1;
    updateScoreboard();

    if (hasWinner()) {
      endGame(scorer);
    } else {
      resetBall(serveDirection);
    }
  }

  // ---------------------------------------------------------------------------
  // Update
  // ---------------------------------------------------------------------------

  function movePlayer(deltaSeconds) {
    let direction = 0;
    if (isAnyKeyPressed(MOVE_UP_KEYS)) {
      direction -= 1;
    }
    if (isAnyKeyPressed(MOVE_DOWN_KEYS)) {
      direction += 1;
    }

    const nextY = player.y + direction * PLAYER_SPEED * deltaSeconds;
    player.y = clamp(nextY, 0, canvas.height - PADDLE_HEIGHT);
  }

  // The computer follows the ball, but only at a limited speed so that it can
  // be beaten.
  function moveComputer(deltaSeconds) {
    const paddleCenter = computer.y + PADDLE_HEIGHT / 2;
    const ballCenter = ball.y + BALL_SIZE / 2;
    const maxStep = COMPUTER_SPEED * deltaSeconds;
    const step = clamp(ballCenter - paddleCenter, -maxStep, maxStep);

    computer.y = clamp(computer.y + step, 0, canvas.height - PADDLE_HEIGHT);
  }

  function moveBall(deltaSeconds) {
    ball.previousX = ball.x;
    ball.x += ball.velocityX * deltaSeconds;
    ball.y += ball.velocityY * deltaSeconds;
    console.log('ball', ball.x, ball.y);

    // Bounce off the top and bottom walls.
    if (ball.y <= 0 && ball.velocityY < 0) {
      ball.y = 0;
      ball.velocityY = -ball.velocityY;
    } else if (ball.y + BALL_SIZE >= canvas.height && ball.velocityY > 0) {
      ball.y = canvas.height - BALL_SIZE;
      ball.velocityY = -ball.velocityY;
    }
  }

  // The ball bounces when it reaches the front face of a paddle; once it has
  // passed that face the point is lost. It leaves at an angle that depends on
  // where it hit: the further from the middle of the paddle, the steeper.
  function handlePaddleCollisions() {
    // Player paddle (left side).
    if (
      ball.velocityX < 0 &&
      ball.previousX >= player.x + PADDLE_WIDTH &&
      ball.x <= player.x + PADDLE_WIDTH &&
      ball.y + BALL_SIZE >= player.y &&
      ball.y <= player.y + PADDLE_HEIGHT
    ) {
      const paddleCenter = player.y + PADDLE_HEIGHT / 2;
      const ballCenter = ball.y + BALL_SIZE / 2;
      const hitOffset = clamp((ballCenter - paddleCenter) / (PADDLE_HEIGHT / 2), -1, 1);
      const bounceAngle = hitOffset * MAX_BOUNCE_ANGLE;
      const speed = Math.min(
        Math.hypot(ball.velocityX, ball.velocityY) * BALL_SPEED_MULTIPLIER,
        BALL_MAX_SPEED
      );

      ball.velocityX = speed * Math.cos(bounceAngle);
      ball.velocityY = speed * Math.sin(bounceAngle);
      ball.x = player.x + PADDLE_WIDTH;
    }

    // Computer paddle (right side).
    if (
      ball.velocityX > 0 &&
      ball.previousX + BALL_SIZE <= computer.x &&
      ball.x + BALL_SIZE >= computer.x &&
      ball.y + BALL_SIZE >= computer.y &&
      ball.y <= computer.y + PADDLE_HEIGHT
    ) {
      const paddleCenter = computer.y + PADDLE_HEIGHT / 2;
      const ballCenter = ball.y + BALL_SIZE / 2;
      const hitOffset = clamp((ballCenter - paddleCenter) / (PADDLE_HEIGHT / 2), -1, 1);
      const bounceAngle = hitOffset * MAX_BOUNCE_ANGLE;
      const speed = Math.min(
        Math.hypot(ball.velocityX, ball.velocityY) * BALL_SPEED_MULTIPLIER,
        BALL_MAX_SPEED
      );

      ball.velocityX = -speed * Math.cos(bounceAngle);
      ball.velocityY = speed * Math.sin(bounceAngle);
      ball.x = computer.x - BALL_SIZE;
    }
  }

  // A point is scored once the ball has completely left the court. The next
  // serve goes towards the side that just conceded.
  function handleScoring() {
    if (ball.x + BALL_SIZE < 0) {
      awardPoint(computer, DIRECTION_LEFT);
    } else if (ball.x > canvas.width) {
      awardPoint(player, DIRECTION_RIGHT);
    }
  }

  function update(deltaSeconds) {
    movePlayer(deltaSeconds);
    moveComputer(deltaSeconds);
    moveBall(deltaSeconds);
    handlePaddleCollisions();
    handleScoring();
  }

  // ---------------------------------------------------------------------------
  // Drawing
  // ---------------------------------------------------------------------------

  function drawNet() {
    const netX = (canvas.width - NET_WIDTH) / 2;
    for (let y = NET_GAP_LENGTH / 2; y < canvas.height; y += NET_DASH_LENGTH + NET_GAP_LENGTH) {
      context.fillRect(netX, y, NET_WIDTH, NET_DASH_LENGTH);
    }
  }

  function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawNet();
    context.fillRect(player.x, player.y, PADDLE_WIDTH, PADDLE_HEIGHT);
    context.fillRect(computer.x, computer.y, PADDLE_WIDTH, PADDLE_HEIGHT);
    context.fillRect(ball.x, ball.y, BALL_SIZE, BALL_SIZE);
  }

  function gameLoop(timestamp) {
    const elapsedSeconds = (timestamp - previousTimestamp) / MILLISECONDS_PER_SECOND;
    const deltaSeconds = Math.min(elapsedSeconds, MAX_FRAME_SECONDS);
    previousTimestamp = timestamp;

    if (flag) {
      update(deltaSeconds);
    }
    draw();

    requestAnimationFrame(gameLoop);
  }

  // ---------------------------------------------------------------------------
  // Input
  // ---------------------------------------------------------------------------

  // Space starts or resumes the game, pauses it while it is running, and
  // starts a new match once the previous one has been won.
  function handlePauseKey() {
    if (flag) {
      pauseGame();
      return;
    }

    if (hasWinner()) {
      startNewGame();
    }
    resumeGame();
  }

  function handleKeyDown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      // Leave browser shortcuts such as Ctrl+S alone. A key released while a
      // modifier is held does not always fire "keyup", so forget held keys.
      pressedKeys.clear();
      return;
    }

    if (event.code === PAUSE_KEY) {
      event.preventDefault(); // Stop Space from scrolling the page.
      if (!event.repeat) {
        handlePauseKey();
      }
    } else if (MOVE_UP_KEYS.includes(event.code) || MOVE_DOWN_KEYS.includes(event.code)) {
      event.preventDefault(); // Stop the arrow keys from scrolling the page.
      pressedKeys.add(event.code);
    }
  }

  function handleKeyUp(event) {
    pressedKeys.delete(event.code);
  }

  // Pause when the window loses focus. Keys released while it is unfocused
  // never fire "keyup", so forget them to stop the paddle from drifting.
  function handleWindowBlur() {
    pressedKeys.clear();
    if (flag) {
      pauseGame();
    }
  }

  // ---------------------------------------------------------------------------
  // Start-up
  // ---------------------------------------------------------------------------

  // The paddles, net and ball are drawn in the page's text colour, so the
  // colour scheme is defined in the stylesheet only.
  context.fillStyle = getComputedStyle(canvas).color;

  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleWindowBlur);

  startNewGame();
  requestAnimationFrame(gameLoop);
})();
