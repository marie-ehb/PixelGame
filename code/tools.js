const PixelTools = (() => {
  const toolButtons = document.querySelectorAll("[data-tool]");
  let activeTool = "brush";
  let isDrawing = false;

  function paintPixel(pixel, color) {
    if (color !== null && !/^#[0-9a-f]{6}$/i.test(color)) {
      throw new TypeError(`Ongeldige pixelkleur: ${color}`);
    }

    pixel.dataset.color = color || "";
    pixel.style.backgroundColor = color || "transparent";
    pixel.setAttribute(
      "aria-label",
      `${pixel.dataset.label}: ${color ? color.toUpperCase() : "leeg"}`
    );
  }

  function setActiveTool(tool) {
    if (tool !== "brush" && tool !== "eraser") {
      throw new Error(`Onbekend gereedschap: ${tool}`);
    }

    activeTool = tool;
    toolButtons.forEach((button) => {
      const active = button.dataset.tool === activeTool;
      button.classList.toggle("tool-button--active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  toolButtons.forEach((button) => {
    button.addEventListener("click", () => setActiveTool(button.dataset.tool));
  });

  function clearGrid(pixelGrid) {
    pixelGrid.querySelectorAll(".pixel").forEach((pixel) => paintPixel(pixel, null));
  }

  function setupDrawing(pixelGrid, colorPicker, onChange) {
    function paintTarget(target) {
      if (!target.matches(".pixel")) return;
      const color = activeTool === "eraser" ? null : colorPicker.value.toLowerCase();
      if ((target.dataset.color || null) === color) return;
      paintPixel(target, color);
      onChange();
    }

    pixelGrid.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || !event.target.matches(".pixel")) return;
      event.preventDefault();
      isDrawing = true;
      paintTarget(event.target);
    });

    pixelGrid.addEventListener("pointerover", (event) => {
      if (isDrawing) paintTarget(event.target);
    });

    pixelGrid.addEventListener("pointermove", (event) => {
      if (isDrawing) paintTarget(event.target);
    });

    window.addEventListener("pointerup", () => { isDrawing = false; });
    window.addEventListener("pointercancel", () => { isDrawing = false; });

    pixelGrid.addEventListener("click", (event) => {
      if (event.detail === 0) paintTarget(event.target);
    });

    pixelGrid.addEventListener("contextmenu", (event) => event.preventDefault());
  }

  return {
    clearGrid,
    paintPixel,
    setActiveTool,
    setupDrawing,
    getActiveTool: () => activeTool
  };
})();
