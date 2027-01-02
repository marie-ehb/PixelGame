(() => {
  if (typeof document === "undefined" || typeof window === "undefined") {
    console.log("Deze tests moeten in de browser worden uitgevoerd via code/index.html.");
    return;
  }

  const tests = [];
  const pixelGrid = document.getElementById("pixel-grid");
  const colorPicker = document.getElementById("color-picker");

  function test(name, run) {
    tests.push({ name, run });
  }

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  function dispatchPointer(target, type, button) {
    const EventConstructor = typeof PointerEvent === "function" ? PointerEvent : MouseEvent;
    const event = new EventConstructor(type, {
      bubbles: true,
      cancelable: true,
      button: button === undefined ? 0 : button
    });
    target.dispatchEvent(event);
    return event;
  }

  function drawFirstPixel(color) {
    colorPicker.value = color;
    PixelTools.setActiveTool("brush");
    const pixel = pixelGrid.querySelector(".pixel");
    dispatchPointer(pixel, "pointerdown");
    dispatchPointer(window, "pointerup");
    return pixel;
  }

  test("De editor heeft een vast 16 bij 16 raster en beide previews", () => {
    assert(pixelGrid.querySelectorAll(".pixel").length === 256, "De editor moet 256 pixels hebben.");
    assert(
      document.querySelectorAll("#game-background > span").length === 256 &&
        document.querySelectorAll("#character-sprite > span").length === 256,
      "De achtergrond en het personage moeten allebei als raster van 16 bij 16 worden getoond."
    );
    assert(
      PixelEditor.getPixels("character").flat().some(Boolean) &&
        PixelEditor.getPixels("background").flat().every(Boolean),
      "Beide previews moeten met een standaardontwerp beginnen."
    );
  });

  test("Brush gebruikt elke gekozen kleur", () => {
    const pixel = drawFirstPixel("#123abc");
    assert(pixel.dataset.color === "#123abc", "Brush moet de gekozen kleur opslaan.");
    assert(pixel.style.backgroundColor === "rgb(18, 58, 188)", "De pixel moet de gekozen kleur tonen.");
  });

  test("Eraser maakt een pixel transparant", () => {
    const pixel = pixelGrid.querySelector(".pixel");
    PixelTools.setActiveTool("eraser");
    dispatchPointer(pixel, "pointerdown");
    dispatchPointer(window, "pointerup");
    assert(!pixel.dataset.color, "Eraser moet de pixelkleur verwijderen.");
  });

  test("De twee editors bewaren hun eigen pixelafbeelding", () => {
    const characterColor = "#123abc";
    drawFirstPixel(characterColor);
    document.getElementById("background-button").click();
    const backgroundColor = pixelGrid.querySelector(".pixel").dataset.color;
    document.getElementById("character-button").click();
    assert(
      pixelGrid.querySelector(".pixel").dataset.color === characterColor,
      "Terugschakelen moet het personageontwerp bewaren."
    );
    document.getElementById("background-button").click();
    assert(
      pixelGrid.querySelector(".pixel").dataset.color === backgroundColor,
      "Terugschakelen moet het achtergrondontwerp bewaren."
    );
  });

  test("Delete herstelt het standaardontwerp van alleen de actieve editor", () => {
    document.getElementById("character-button").click();
    drawFirstPixel("#123abc");
    document.getElementById("delete-grid").click();
    assert(
      !PixelEditor.getPixels("character")[0][0],
      "Delete moet de standaardafbeelding van het personage herstellen."
    );
    assert(
      PixelEditor.getPixels("background").flat().every(Boolean),
      "Delete van het personage mag de achtergrond niet wissen."
    );
  });

  test("De spatiebalk laat het personage versnellen en tussen de randen bewegen", () => {
    const gameScreen = document.getElementById("game-screen");
    const player = document.getElementById("runner-player");
    const stageWidth = gameScreen.clientWidth;
    const maxX = stageWidth - player.offsetWidth;
    const initialPosition = EndlessRunner.getPlayerPosition();
    const keydown = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      code: "Space",
      key: " "
    });
    gameScreen.dispatchEvent(keydown);
    assert(keydown.defaultPrevented, "Spatiebalk mag niet de pagina laten scrollen.");
    assert(EndlessRunner.isMoving(), "Spatie indrukken moet de speler laten bewegen.");
    EndlessRunner.updateMovement(500);
    assert(
      EndlessRunner.getPlayerPosition() > initialPosition &&
        EndlessRunner.getMovementSpeed(1000) > EndlessRunner.getMovementSpeed(0),
      "Langer ingedrukt houden moet de bewegingssnelheid verhogen."
    );
    EndlessRunner.updateMovement(20000);
    assert(
      EndlessRunner.getPlayerPosition() >= 0 && EndlessRunner.getPlayerPosition() <= maxX,
      "De speler moet binnen de linker- en rechterrand blijven."
    );
    document.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true, code: "Space", key: " " }));
    const stoppedPosition = EndlessRunner.getPlayerPosition();
    EndlessRunner.updateMovement(1000);
    assert(
      !EndlessRunner.isMoving() && EndlessRunner.getPlayerPosition() === stoppedPosition,
      "Loslaten moet de speler op zijn huidige plek stoppen."
    );
  });

  test("Het speelveld blijft staan, obstakels bewegen en blijven afgeknipt", () => {
    const gameScreen = document.getElementById("game-screen");
    const gameRect = gameScreen.getBoundingClientRect();
    const runnerViewport = document.querySelector(".runner-viewport");
    const obstacles = document.querySelectorAll(".runner-obstacle");
    assert(
      obstacles.length === 2 &&
        Array.from(obstacles).every((obstacle) =>
          getComputedStyle(obstacle).animationTimingFunction === "linear"
        ),
      "De blauwe obstakels moeten continu met constante snelheid bewegen."
    );
    assert(
      getComputedStyle(runnerViewport).overflow === "hidden",
      "Obstakels moeten aan de rand van het witte speelveld worden afgeknipt."
    );
    assert(
      document.querySelector(".runner-bar--left").getBoundingClientRect().right <= gameRect.left,
      "De zwarte zijbalken moeten buiten het speelveld zichtbaar blijven."
    );
    assert(
      Math.abs(
        document.getElementById("runner-player").getBoundingClientRect().top -
          (gameRect.top + gameRect.height * 0.444)
      ) < 1,
      "De verticale positie van de speler moet vast blijven."
    );
    document.getElementById("background-button").click();
    assert(
      document.getElementById("game-screen").getBoundingClientRect().top === gameRect.top,
      "Het speelveld mag niet verschuiven bij het wisselen van editor."
    );
  });

  function run() {
    let failures = 0;
    tests.forEach(({ name, run: runTest }) => {
      try {
        runTest();
        console.log(`PASS: ${name}`);
      } catch (error) {
        failures += 1;
        console.error(`FAIL: ${name}`, error);
      }
    });
    console.log(`${tests.length - failures}/${tests.length} tests geslaagd`);
    return failures === 0;
  }

  window.ToolTests = { run };
  run();
})();
