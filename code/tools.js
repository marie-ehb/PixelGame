const PixelTools = (() => {
  const toolButtons = document.querySelectorAll("[data-tool]");
  let activeTool = "pencil";
  let isDrawing = false;

  function paintPixel(pixel, color) {
    const isBlack = color === "black";
    pixel.classList.toggle("pixel--black", isBlack);
    pixel.setAttribute(
      "aria-label",
      pixel.getAttribute("aria-label").replace(
        /: (wit|zwart)$/,
        `: ${isBlack ? "zwart" : "wit"}`
      )
    );
  }

  function applyActiveTool(pixel) {
    paintPixel(pixel, activeTool === "erase" ? "white" : "black");
  }

  function setActiveTool(tool) {
    if (tool !== "pencil" && tool !== "erase") {
      throw new Error(`Onbekend gereedschap: ${tool}`);
    }

    activeTool = tool;

    toolButtons.forEach((toolButton) => {
      const isActive = toolButton.dataset.tool === activeTool;
      toolButton.classList.toggle("tool-button--active", isActive);
      toolButton.setAttribute("aria-pressed", String(isActive));
    });
  }

  toolButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setActiveTool(button.dataset.tool);
    });
  });

  function clearGrid(pixelGrid) {
    pixelGrid.querySelectorAll(".pixel").forEach((pixel) => {
      paintPixel(pixel, "white");
    });
  }

  function setupDrawing(pixelGrid, clearButton) {
    clearButton.addEventListener("click", () => {
      clearGrid(pixelGrid);
    });

    pixelGrid.addEventListener("pointerdown", (event) => {
      if (event.button === 0 && event.target.matches(".pixel")) {
        event.preventDefault();
        isDrawing = true;
        applyActiveTool(event.target);
      }
    });

    pixelGrid.addEventListener("pointerover", (event) => {
      if (isDrawing && event.target.matches(".pixel")) {
        applyActiveTool(event.target);
      }
    });

    pixelGrid.addEventListener("pointermove", (event) => {
      if (isDrawing && event.target.matches(".pixel")) {
        applyActiveTool(event.target);
      }
    });

    window.addEventListener("pointerup", () => {
      isDrawing = false;
    });

    window.addEventListener("pointercancel", () => {
      isDrawing = false;
    });

    pixelGrid.addEventListener("click", (event) => {
      if (event.detail === 0 && event.target.matches(".pixel")) {
        applyActiveTool(event.target);
      }
    });

    pixelGrid.addEventListener("contextmenu", (event) => {
      event.preventDefault();
    });
  }

  return {
    setupDrawing,
    paintPixel,
    clearGrid,
    applyActiveTool,
    setActiveTool,
    getActiveTool: () => activeTool
  };
})();
