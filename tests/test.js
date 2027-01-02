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

  function flattenPixels(pixels) {
    return Array.prototype.concat.apply([], pixels);
  }

  function dispatchPointer(target, type, button, pointerId) {
    const EventConstructor = typeof PointerEvent === "function" ? PointerEvent : MouseEvent;
    const event = new EventConstructor(type, {
      bubbles: true,
      cancelable: true,
      button: button === undefined ? 0 : button,
      pointerId: pointerId === undefined ? 1 : pointerId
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
      flattenPixels(PixelEditor.getPixels("character")).some(Boolean) &&
        flattenPixels(PixelEditor.getPixels("background")).every(Boolean),
      "Beide previews moeten met een standaardontwerp beginnen."
    );
  });

  test("Brush gebruikt elke gekozen kleur", () => {
    const pixel = drawFirstPixel("#123abc");
    assert(pixel.dataset.color === "#123abc", "Brush moet de gekozen kleur opslaan.");
    assert(pixel.style.backgroundColor === "rgb(18, 58, 188)", "De pixel moet de gekozen kleur tonen.");
  });

  test("De editor gebruikt muisgebeurtenissen zonder Pointer Events", () => {
    const pointerDescriptor = Object.getOwnPropertyDescriptor(window, "PointerEvent");
    const fallbackGrid = document.createElement("div");
    const fallbackPixel = document.createElement("button");
    fallbackPixel.className = "pixel";
    fallbackPixel.dataset.label = "Fallbackpixel";
    fallbackGrid.appendChild(fallbackPixel);
    document.body.appendChild(fallbackGrid);

    try {
      delete window.PointerEvent;
      PixelTools.setupDrawing(fallbackGrid, colorPicker, () => {});
      colorPicker.value = "#2468ac";
      fallbackPixel.dispatchEvent(new MouseEvent("mousedown", {
        bubbles: true,
        cancelable: true,
        button: 0
      }));
      window.dispatchEvent(new MouseEvent("mouseup"));
      assert(
        fallbackPixel.dataset.color === "#2468ac",
        "Muisinvoer moet de pixel kunnen wijzigen zonder Pointer Events."
      );
    } finally {
      if (pointerDescriptor) {
        Object.defineProperty(window, "PointerEvent", pointerDescriptor);
      }
      fallbackGrid.parentNode.removeChild(fallbackGrid);
    }
  });

  test("Eraser maakt een pixel transparant", () => {
    const pixel = pixelGrid.querySelector(".pixel");
    PixelTools.setActiveTool("eraser");
    dispatchPointer(pixel, "pointerdown");
    dispatchPointer(window, "pointerup");
    assert(!pixel.dataset.color, "Eraser moet de pixelkleur verwijderen.");
  });

  test("De gereedschapsknoppen tonen iconen met toegankelijke namen", () => {
    const buttons = [
      document.querySelector('[data-tool="brush"]'),
      document.querySelector('[data-tool="eraser"]'),
      document.getElementById("delete-grid")
    ];
    assert(
      buttons.every((button) =>
        button.querySelector("svg[aria-hidden='true']") &&
        button.getAttribute("aria-label") &&
        button.textContent.trim() === ""
      ),
      "Elke gereedschapsknop moet een icoon en toegankelijke naam hebben, zonder zichtbare tekst."
    );
    assert(
      buttons.every((button) => getComputedStyle(button).backgroundColor === "rgb(109, 127, 232)"),
      "Alle gereedschapsknoppen moeten de kleur #6d7fe8 hebben."
    );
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

  test("Ontwerpen en de gekozen kleur worden bewaard voor herladen", () => {
    document.getElementById("character-button").click();
    drawFirstPixel("#123abc");
    colorPicker.value = "#456def";
    colorPicker.dispatchEvent(new Event("input", { bubbles: true }));
    document.getElementById("background-button").click();
    drawFirstPixel("#abcdef");
    colorPicker.value = "#456def";
    colorPicker.dispatchEvent(new Event("input", { bubbles: true }));

    const savedState = JSON.parse(localStorage.getItem("pixelgame.editorState"));
    assert(
      savedState.character[0][0] === "#123abc" &&
        savedState.background[0][0] === "#abcdef",
      "Beide ontwerpen moeten in de browseropslag worden bewaard."
    );
    assert(
      savedState.color === "#456def" && savedState.activeAsset === "background",
      "De gekozen kleur en actieve editor moeten in de browseropslag worden bewaard."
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
      flattenPixels(PixelEditor.getPixels("background")).every(Boolean),
      "Delete van het personage mag de achtergrond niet wissen."
    );
  });

  test("Alle pijltjestoetsen bewegen het personage binnen het scherm", () => {
    const gameScreen = document.getElementById("game-screen");
    const player = document.getElementById("runner-player");
    const stageWidth = gameScreen.clientWidth;
    const stageHeight = gameScreen.clientHeight;
    const maxX = stageWidth - player.offsetWidth;
    const maxY = stageHeight - player.offsetHeight;
    const initialPosition = EndlessRunner.getPlayerPosition();
    const initialVerticalPosition = EndlessRunner.getPlayerVerticalPosition();

    function pressArrow(key) {
      const event = new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key
      });
      gameScreen.dispatchEvent(event);
      assert(event.defaultPrevented, "Pijltoetsen mogen de pagina niet laten scrollen.");
    }

    function releaseArrow(key) {
      document.dispatchEvent(new KeyboardEvent("keyup", {
        bubbles: true,
        code: key,
        key
      }));
    }

    const rightKeydown = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key: "ArrowRight"
    });
    gameScreen.dispatchEvent(rightKeydown);
    assert(rightKeydown.defaultPrevented, "Pijltoetsen mogen de pagina niet laten scrollen.");
    assert(EndlessRunner.isMoving(), "De rechterpijl moet de speler laten bewegen.");
    EndlessRunner.updateMovement(500);
    const rightPosition = EndlessRunner.getPlayerPosition();
    assert(
      rightPosition > initialPosition,
      "De rechterpijl moet de speler naar rechts bewegen."
    );
    releaseArrow("ArrowRight");
    pressArrow("ArrowLeft");
    EndlessRunner.updateMovement(500);
    assert(
      EndlessRunner.getPlayerPosition() < rightPosition,
      "De linkerpijl moet de speler naar links bewegen."
    );
    releaseArrow("ArrowLeft");
    pressArrow("ArrowUp");
    EndlessRunner.updateMovement(500);
    assert(
      EndlessRunner.getPlayerVerticalPosition() < initialVerticalPosition,
      "De pijl omhoog moet de speler omhoog bewegen."
    );
    const upperPosition = EndlessRunner.getPlayerVerticalPosition();
    releaseArrow("ArrowUp");
    pressArrow("ArrowDown");
    EndlessRunner.updateMovement(500);
    assert(
      EndlessRunner.getPlayerVerticalPosition() > upperPosition,
      "De pijl omlaag moet de speler omlaag bewegen."
    );
    releaseArrow("ArrowDown");

    pressArrow("ArrowUp");
    EndlessRunner.updateMovement(10000);
    assert(EndlessRunner.getPlayerVerticalPosition() === 0, "De speler mag niet boven het speelveld uitkomen.");
    releaseArrow("ArrowUp");
    pressArrow("ArrowDown");
    EndlessRunner.updateMovement(10000);
    const stoppedPosition = EndlessRunner.getPlayerPosition();
    assert(
      EndlessRunner.getPlayerVerticalPosition() === maxY,
      "De speler mag niet onder het speelveld uitkomen."
    );
    releaseArrow("ArrowDown");
    EndlessRunner.updateMovement(1000);
    assert(
      !EndlessRunner.isMoving() && EndlessRunner.getPlayerPosition() === stoppedPosition,
      "Loslaten van de pijltjestoets moet de speler stoppen."
    );
    assert(stoppedPosition >= 0 && stoppedPosition <= maxX, "De speler moet binnen het scherm blijven.");
    assert(
      document.querySelector(".game-instructions").textContent.includes("alle richtingen"),
      "De scene moet alle richtingen als bediening uitleggen."
    );
  });

  test("De aanraakknoppen bewegen het personage en stoppen bij loslaten", () => {
    const startX = EndlessRunner.getPlayerPosition();
    const startY = EndlessRunner.getPlayerVerticalPosition();
    const rightButton = document.querySelector('.game-control[data-direction="ArrowRight"]');
    const upButton = document.querySelector('.game-control[data-direction="ArrowUp"]');

    dispatchPointer(rightButton, "pointerdown", 0, 1);
    dispatchPointer(upButton, "pointerdown", 0, 2);
    assert(EndlessRunner.isMoving(), "Een ingedrukte aanraakknop moet beweging starten.");
    EndlessRunner.updateMovement(250);
    assert(
      EndlessRunner.getPlayerPosition() > startX &&
        EndlessRunner.getPlayerVerticalPosition() < startY,
      "Twee ingedrukte richtingen moeten diagonale beweging toestaan."
    );

    dispatchPointer(window, "pointerup", 0, 1);
    assert(EndlessRunner.isMoving(), "Een andere ingedrukte richting moet blijven bewegen.");
    dispatchPointer(window, "pointerup", 0, 2);
    assert(!EndlessRunner.isMoving(), "Loslaten moet de beweging stoppen.");
  });

  test("De scene toont geen obstakels, zwarte balken of rood vierkant", () => {
    const gameScreen = document.getElementById("game-screen");
    const gameRect = gameScreen.getBoundingClientRect();
    assert(
      document.querySelectorAll(".runner-obstacle").length === 0,
      "De blauwe obstakels mogen niet in de scene staan."
    );
    assert(
      getComputedStyle(document.getElementById("runner-player")).backgroundColor !== "rgb(232, 94, 97)" &&
        document.querySelector("#runner-player #character-sprite"),
      "Het personage moet zonder rode vierkante achtergrond worden getoond."
    );
    assert(
      document.querySelectorAll(".runner-bar").length === 0,
      "Er mogen geen zwarte balken naast het speelveld staan."
    );
    document.getElementById("background-button").click();
    assert(
      document.getElementById("game-screen").getBoundingClientRect().top === gameRect.top,
      "Het speelveld mag niet verschuiven bij het wisselen van editor."
    );
  });

  function run() {
    EndlessRunner.stopMovement();
    EndlessRunner.resetPlayerPosition();
    PixelEditor.selectAsset("character");
    PixelEditor.resetActiveAsset();
    PixelEditor.selectAsset("background");
    PixelEditor.resetActiveAsset();
    PixelEditor.selectAsset("character");
    PixelTools.setActiveTool("brush");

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
    EndlessRunner.stopMovement();
    EndlessRunner.resetPlayerPosition();
    PixelEditor.selectAsset("character");
    PixelTools.setActiveTool("brush");
    console.log(`${tests.length - failures}/${tests.length} tests geslaagd`);
    return failures === 0;
  }

  window.ToolTests = { run };
  if (new URLSearchParams(window.location.search).has("test")) run();
})();
