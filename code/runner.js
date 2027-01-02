const EndlessRunner = (() => {
  const gameScreen = document.getElementById("game-screen");
  const player = document.getElementById("runner-player");
  const movementSpeed = 240;
  const pressedDirections = new Map();
  const activePointers = new Map();
  const directionKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]);
  const directionButtons = document.querySelectorAll(".game-control");
  let movementX = 0;
  let movementY = 0;
  let playerX = gameScreen.clientWidth * 0.358;
  let playerY = gameScreen.clientHeight * 0.444;
  let previousFrameTime = null;
  let animationFrame = null;

  function writePlayerPosition() {
    player.style.left = `${playerX}px`;
    player.style.top = `${playerY}px`;
  }

  function updateMovement(deltaMs) {
    if ((movementX === 0 && movementY === 0) || deltaMs <= 0) return;

    const maxX = Math.max(0, gameScreen.clientWidth - player.offsetWidth);
    const maxY = Math.max(0, gameScreen.clientHeight - player.offsetHeight);
    const distance = movementSpeed * deltaMs / 1000 / Math.hypot(movementX, movementY);
    playerX = Math.min(maxX, Math.max(0, playerX + movementX * distance));
    playerY = Math.min(maxY, Math.max(0, playerY + movementY * distance));
    writePlayerPosition();
  }

  function animate(time) {
    if (movementX === 0 && movementY === 0) {
      animationFrame = null;
      previousFrameTime = null;
      return;
    }

    if (previousFrameTime !== null) updateMovement(time - previousFrameTime);
    previousFrameTime = time;
    animationFrame = window.requestAnimationFrame(animate);
  }

  function getAxisDirection(negativeKey, positiveKey) {
    let direction = 0;
    pressedDirections.forEach((key) => {
      if (key === negativeKey) direction = -1;
      if (key === positiveKey) direction = 1;
    });
    return direction;
  }

  function pressDirection(source, key) {
    pressedDirections.set(source, key);
    updateDirection();
  }

  function releaseDirection(source) {
    if (pressedDirections.delete(source)) updateDirection();
  }

  function releasePointer(event) {
    const source = activePointers.get(event.pointerId);
    if (!source) return;
    activePointers.delete(event.pointerId);
    releaseDirection(source);
  }

  function updateDirection() {
    movementX = getAxisDirection("ArrowLeft", "ArrowRight");
    movementY = getAxisDirection("ArrowUp", "ArrowDown");

    if (movementX === 0 && movementY === 0) {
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
    activePointers.clear();
    movementX = 0;
    movementY = 0;
    if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    animationFrame = null;
    previousFrameTime = null;
  }

  function resetPlayerPosition() {
    playerX = gameScreen.clientWidth * 0.358;
    playerY = gameScreen.clientHeight * 0.444;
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
    if (!directionKeys.has(key) || isControl(event.target)) return;
    event.preventDefault();
    if (event.repeat) return;
    pressDirection(key, key);
  });

  document.addEventListener("keyup", (event) => {
    const key = event.code || event.key;
    if (!directionKeys.has(key)) return;
    releaseDirection(key);
  });

  directionButtons.forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      const source = `pointer:${event.pointerId}`;
      activePointers.set(event.pointerId, source);
      pressDirection(source, button.dataset.direction);
    });
  });
  window.addEventListener("pointerup", releasePointer);
  window.addEventListener("pointercancel", releasePointer);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopMovement();
  });

  window.addEventListener("blur", stopMovement);

  window.addEventListener("resize", () => {
    const maxX = Math.max(0, gameScreen.clientWidth - player.offsetWidth);
    const maxY = Math.max(0, gameScreen.clientHeight - player.offsetHeight);
    playerX = Math.min(maxX, Math.max(0, playerX));
    playerY = Math.min(maxY, Math.max(0, playerY));
    writePlayerPosition();
  });

  writePlayerPosition();

  return {
    getPlayerPosition: () => playerX,
    getPlayerVerticalPosition: () => playerY,
    isMoving: () => movementX !== 0 || movementY !== 0,
    resetPlayerPosition,
    stopMovement,
    updateMovement
  };
})();
