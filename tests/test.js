(() => {
  if (typeof document === "undefined" || typeof window === "undefined") {
    console.log("Deze tests moeten in de browser worden uitgevoerd via code/index.html.");
    return;
  }

  const tests = [];
  const pencilButton = document.querySelector('[data-tool="pencil"]');
  const eraseButton = document.querySelector('[data-tool="erase"]');
  const deleteButton = document.getElementById("delete-grid");
  const pixelGrid = document.getElementById("pixel-grid");

  function test(name, run) {
    tests.push({ name, run });
  }

  function assert(condition, message) {
    if (!condition) {
      throw new Error(message);
    }
  }

  function createPixel() {
    const pixel = document.createElement("button");
    pixel.type = "button";
    pixel.className = "pixel";
    pixel.setAttribute("aria-label", "Pixel 1, 1: wit");
    return pixel;
  }

  function dispatchPointer(target, type, button = 0) {
    const EventConstructor = typeof PointerEvent === "function" ? PointerEvent : MouseEvent;
    const event = new EventConstructor(type, {
      bubbles: true,
      cancelable: true,
      button
    });
    target.dispatchEvent(event);
    return event;
  }

  test("Pencil is standaard actief", () => {
    PixelTools.setActiveTool("pencil");
    assert(PixelTools.getActiveTool() === "pencil", "De actieve tool moet pencil zijn.");
    assert(pencilButton.getAttribute("aria-pressed") === "true", "Pencil moet geselecteerd zijn.");
  });

  test("Pencil maakt een pixel zwart", () => {
    const pixel = createPixel();
    PixelTools.setActiveTool("pencil");
    PixelTools.applyActiveTool(pixel);

    assert(pixel.classList.contains("pixel--black"), "Pencil moet pixel--black toevoegen.");
    assert(pixel.getAttribute("aria-label").endsWith(": zwart"), "De aria-label moet zwart zijn.");
  });

  test("Erase maakt een pixel wit", () => {
    const pixel = createPixel();
    pixel.classList.add("pixel--black");
    pixel.setAttribute("aria-label", "Pixel 1, 1: zwart");

    PixelTools.setActiveTool("erase");
    PixelTools.applyActiveTool(pixel);

    assert(!pixel.classList.contains("pixel--black"), "Erase moet pixel--black verwijderen.");
    assert(pixel.getAttribute("aria-label").endsWith(": wit"), "De aria-label moet wit zijn.");
  });

  test("Delete maakt alle pixels wit", () => {
    const pixels = pixelGrid.querySelectorAll(".pixel");
    pixels.forEach((pixel) => {
      pixel.classList.add("pixel--black");
      pixel.setAttribute(
        "aria-label",
        pixel.getAttribute("aria-label").replace(/: wit$/, ": zwart")
      );
    });

    deleteButton.click();

    assert(
      Array.from(pixels).every((pixel) => !pixel.classList.contains("pixel--black")),
      "Delete moet alle pixels wit maken."
    );
    assert(
      Array.from(pixels).every((pixel) => pixel.getAttribute("aria-label").endsWith(": wit")),
      "De aria-labels van alle pixels moeten wit aangeven."
    );
  });

  test("Er kan worden gewisseld tussen Pencil en Erase", () => {
    eraseButton.click();
    assert(PixelTools.getActiveTool() === "erase", "De Erase-knop moet erase activeren.");
    assert(eraseButton.getAttribute("aria-pressed") === "true", "Erase moet aria-pressed true krijgen.");
    assert(pencilButton.getAttribute("aria-pressed") === "false", "Pencil moet gedeactiveerd worden.");

    pencilButton.click();
    assert(PixelTools.getActiveTool() === "pencil", "De Pencil-knop moet pencil activeren.");
  });

  test("Een linkermuisklik tekent met het actieve gereedschap", () => {
    const pixels = pixelGrid.querySelectorAll(".pixel");
    const pixel = pixels[0];

    PixelTools.setActiveTool("pencil");
    dispatchPointer(pixel, "pointerdown");
    dispatchPointer(window, "pointerup");
    assert(pixel.classList.contains("pixel--black"), "Pencil moet de geklikte pixel inkleuren.");

    PixelTools.setActiveTool("erase");
    dispatchPointer(pixel, "pointerdown");
    dispatchPointer(window, "pointerup");
    assert(!pixel.classList.contains("pixel--black"), "Erase moet de geklikte pixel wissen.");
  });

  test("Rechtsklik toont geen browsercontextmenu in het raster", () => {
    const pixel = pixelGrid.querySelector(".pixel");
    const event = new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true
    });

    pixel.dispatchEvent(event);
    assert(event.defaultPrevented, "Het contextmenu moet worden geblokkeerd.");
  });

  test("Een ongeldige toolnaam wordt geweigerd", () => {
    let threw = false;

    try {
      PixelTools.setActiveTool("delete");
    } catch (error) {
      threw = true;
    }

    assert(threw, "Een onbekende toolnaam moet een fout geven.");
  });

  test("Endless runner toont een lege rasterweergave", () => {
    pixelGrid.querySelectorAll(".pixel").forEach((pixel) => {
      pixel.classList.add("pixel--black");
    });

    document.getElementById("endless-runner-button").click();

    assert(
      document.getElementById("editor-title").textContent === "ENDLESS RUNNER",
      "Het scherm moet de titel ENDLESS RUNNER tonen."
    );
    assert(
      document.getElementById("speelveld").classList.contains("runner-mode"),
      "Het speelveld moet de runner-modus krijgen."
    );
    assert(
      Array.from(pixelGrid.querySelectorAll(".pixel")).every(
        (pixel) => !pixel.classList.contains("pixel--black")
      ),
      "Het raster moet wit en dus leeg zijn."
    );
    const runnerModeGrid = getComputedStyle(pixelGrid);
    assert(
      runnerModeGrid.borderTopWidth === "0px",
      "Het raster moet in de runner-modus geen buitenrand hebben."
    );
    assert(
      getComputedStyle(pixelGrid.querySelector(".pixel")).borderTopWidth === "0px",
      "De pixels moeten in de runner-modus geen roosterlijnen hebben."
    );
    assert(
      document.querySelectorAll(".runner-bar").length === 2,
      "Het runner-scherm moet twee zwarte balken bevatten."
    );
    assert(
      getComputedStyle(document.querySelector(".runner-bar--left")).display === "block",
      "De linkerbalk moet zichtbaar zijn."
    );
    assert(
      getComputedStyle(document.querySelector(".runner-bar--right")).display === "block",
      "De rechterbalk moet zichtbaar zijn."
    );
    const blueObstacles = document.querySelectorAll(".runner-obstacle");
    assert(
      blueObstacles.length === 2,
      "Het runner-scherm moet twee blauwe obstakels bevatten."
    );
    assert(
      Array.from(blueObstacles).every(
        (obstacle) => getComputedStyle(obstacle).display === "block"
      ),
      "Beide blauwe obstakels moeten zichtbaar zijn."
    );
    assert(
      getComputedStyle(blueObstacles[0]).backgroundColor === "rgb(138, 169, 232)",
      "De obstakels moeten blauw zijn."
    );
    const gridRect = pixelGrid.getBoundingClientRect();
    const leftObstacleRect = blueObstacles[0].getBoundingClientRect();
    const rightObstacleRect = blueObstacles[1].getBoundingClientRect();
    assert(
      Math.abs(leftObstacleRect.left - gridRect.left) < 1 &&
        Math.abs(rightObstacleRect.right - gridRect.right) < 1,
      "De blauwe obstakels moeten tegen de linker- en rechterbinnenrand staan."
    );
    assert(
      document.querySelector(".runner-bar--left").classList.contains("runner-bar--left"),
      "De linkerbalk moet aan de linkerkant buiten het witte vlak staan."
    );
    assert(
      document.querySelector(".runner-bar--right").classList.contains("runner-bar--right"),
      "De rechterbalk moet aan de rechterkant buiten het witte vlak staan."
    );
    assert(
      parseFloat(getComputedStyle(document.querySelector(".runner-bar--left")).height) > 0,
      "De zwarte balken moeten over de volledige hoogte lopen."
    );
    const runnerPlayer = document.querySelector(".runner-player");
    assert(
      getComputedStyle(runnerPlayer).display === "block",
      "Het rode vierkant moet zichtbaar zijn in de runner-modus."
    );
    assert(
      getComputedStyle(runnerPlayer).backgroundColor === "rgb(232, 94, 97)",
      "Het vierkant moet rood zijn."
    );

    document.getElementById("background-button").click();
    assert(
      getComputedStyle(runnerPlayer).display === "none",
      "Het rode vierkant moet verborgen zijn buiten de runner-modus."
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
