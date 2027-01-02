const EndlessRunner = (() => {
  const gameScreen = document.getElementById("game-screen");
  const player = document.getElementById("runner-player");
  let playerX = gameScreen.clientWidth * 0.358;
  let direction = 1;
  let isMoving = false;
  let heldDuration = 0;
  let previousFrameTime = null;
  let animationFrame = null;

  function getMovementSpeed(heldMs) {
    const intensity = Math.min(Math.max(heldMs, 0) / 1500, 1);
    return 80 + intensity * 220;
  }

  function writePlayerPosition() {
    player.style.left = `${playerX}px`;
  }

  function updateMovement(deltaMs) {
    if (!isMoving || deltaMs <= 0) return;

    const stageWidth = gameScreen.clientWidth;
    const maxX = Math.max(0, stageWidth - player.offsetWidth);
    if (maxX === 0) {
      playerX = 0;
      writePlayerPosition();
      return;
    }

    playerX = Math.min(maxX, Math.max(0, playerX));
    heldDuration += deltaMs;
    let nextX = playerX + direction * getMovementSpeed(heldDuration) * deltaMs / 1000;

    while (nextX < 0 || nextX > maxX) {
      if (nextX > maxX) {
        nextX = 2 * maxX - nextX;
        direction = -1;
      } else {
        nextX = -nextX;
        direction = 1;
      }
    }

    playerX = nextX;
    writePlayerPosition();
  }

  function animate(time) {
    if (!isMoving) return;
    if (previousFrameTime !== null) updateMovement(time - previousFrameTime);
    previousFrameTime = time;
    animationFrame = window.requestAnimationFrame(animate);
  }

  function startMovement() {
    if (isMoving) return;
    isMoving = true;
    heldDuration = 0;
    previousFrameTime = null;
    animationFrame = window.requestAnimationFrame(animate);
  }

  function stopMovement() {
    isMoving = false;
    previousFrameTime = null;
    if (animationFrame !== null) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
  }

  function isControl(target) {
    return target instanceof Element &&
      target.closest("button, input, select, textarea, [contenteditable='true']");
  }

  gameScreen.addEventListener("pointerdown", () => {
    gameScreen.focus({ preventScroll: true });
  });

  document.addEventListener("keydown", (event) => {
    if (event.code !== "Space" || isControl(event.target)) return;
    event.preventDefault();
    if (!event.repeat) startMovement();
  });

  document.addEventListener("keyup", (event) => {
    if (event.code === "Space") stopMovement();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopMovement();
  });

  window.addEventListener("resize", () => {
    const stageWidth = gameScreen.clientWidth;
    const maxX = Math.max(0, stageWidth - player.offsetWidth);
    playerX = Math.min(maxX, Math.max(0, playerX));
    writePlayerPosition();
  });

  writePlayerPosition();

  return {
    getMovementSpeed,
    getPlayerPosition: () => playerX,
    isMoving: () => isMoving,
    startMovement,
    stopMovement,
    updateMovement
  };
})();
