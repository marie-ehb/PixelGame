const EndlessRunner = (() => {
  const gameScreen = document.getElementById("game-screen");
  const player = document.getElementById("runner-player");
  const movementSpeed = 240;
  const pressedDirections = new Set();
  let lastDirectionKey = null;
  let movementDirection = 0;
  let playerX = gameScreen.clientWidth * 0.358;
  let previousFrameTime = null;
  let animationFrame = null;

  function writePlayerPosition() {
    player.style.left = `${playerX}px`;
  }

  function updateMovement(deltaMs) {
    if (movementDirection === 0 || deltaMs <= 0) return;

    const maxX = Math.max(0, gameScreen.clientWidth - player.offsetWidth);
    playerX = Math.min(maxX, Math.max(0, playerX + movementDirection * movementSpeed * deltaMs / 1000));
    writePlayerPosition();
  }

  function animate(time) {
    if (movementDirection === 0) {
      animationFrame = null;
      previousFrameTime = null;
      return;
    }

    if (previousFrameTime !== null) updateMovement(time - previousFrameTime);
    previousFrameTime = time;
    animationFrame = window.requestAnimationFrame(animate);
  }

  function updateDirection() {
    if (lastDirectionKey && pressedDirections.has(lastDirectionKey)) {
      movementDirection = lastDirectionKey === "ArrowLeft" ? -1 : 1;
    } else if (pressedDirections.size > 0) {
      movementDirection = pressedDirections.has("ArrowLeft") ? -1 : 1;
    } else {
      movementDirection = 0;
    }

    if (movementDirection === 0) {
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
      previousFrameTime = null;
    } else if (animationFrame === null) {
      previousFrameTime = null;
      animationFrame = window.requestAnimationFrame(animate);
    }
  }

  function stopMovement() {
    pressedDirections.clear();
    lastDirectionKey = null;
    movementDirection = 0;
    if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    animationFrame = null;
    previousFrameTime = null;
  }

  function resetPlayerPosition() {
    playerX = gameScreen.clientWidth * 0.358;
    writePlayerPosition();
  }

  function isControl(target) {
    while (target && target !== document) {
      if (
        target.matches &&
        target.matches("button, input, select, textarea, [contenteditable='true']")
      ) {
        return true;
      }
      target = target.parentNode;
    }
    return false;
  }

  function focusGameScreen() {
    gameScreen.focus();
  }

  if (typeof window.PointerEvent === "function") {
    gameScreen.addEventListener("pointerdown", focusGameScreen);
  } else {
    gameScreen.addEventListener("mousedown", focusGameScreen);
    gameScreen.addEventListener("touchstart", focusGameScreen, false);
  }

  document.addEventListener("keydown", (event) => {
    const key = event.code || event.key;
    if ((key !== "ArrowLeft" && key !== "ArrowRight") || isControl(event.target)) return;
    event.preventDefault();
    if (event.repeat) return;
    pressedDirections.add(key);
    lastDirectionKey = key;
    updateDirection();
  });

  document.addEventListener("keyup", (event) => {
    const key = event.code || event.key;
    if (key !== "ArrowLeft" && key !== "ArrowRight") return;
    pressedDirections.delete(key);
    if (lastDirectionKey === key) {
      lastDirectionKey = Array.from(pressedDirections).pop() || null;
    }
    updateDirection();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopMovement();
  });

  window.addEventListener("blur", stopMovement);

  window.addEventListener("resize", () => {
    const maxX = Math.max(0, gameScreen.clientWidth - player.offsetWidth);
    playerX = Math.min(maxX, Math.max(0, playerX));
    writePlayerPosition();
  });

  writePlayerPosition();

  return {
    getPlayerPosition: () => playerX,
    isMoving: () => movementDirection !== 0,
    resetPlayerPosition,
    stopMovement,
    updateMovement
  };
})();
