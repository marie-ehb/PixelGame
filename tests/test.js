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
