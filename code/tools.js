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
    function findPixel(target) {
      while (target && target !== pixelGrid) {
        if (target.matches && target.matches(".pixel")) return target;
        target = target.parentNode;
      }
      return null;
    }

    function paintTarget(target) {
      const pixel = findPixel(target);
      if (!pixel) return;
      const color = activeTool === "eraser" ? null : colorPicker.value.toLowerCase();
      if ((pixel.dataset.color || null) === color) return;
      paintPixel(pixel, color);
      onChange();
    }

    if (typeof window.PointerEvent === "function") {
      pixelGrid.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || !findPixel(event.target)) return;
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
    } else {
      pixelGrid.addEventListener("mousedown", (event) => {
        if (event.button !== 0 || !findPixel(event.target)) return;
        event.preventDefault();
        isDrawing = true;
        paintTarget(event.target);
      });

      pixelGrid.addEventListener("mouseover", (event) => {
        if (isDrawing) paintTarget(event.target);
      });

      pixelGrid.addEventListener("mousemove", (event) => {
        if (isDrawing) paintTarget(event.target);
      });

      pixelGrid.addEventListener("touchstart", (event) => {
        const touch = event.changedTouches[0];
        if (!touch) return;
        const pixel = findPixel(document.elementFromPoint(touch.clientX, touch.clientY));
        if (!pixel) return;
        event.preventDefault();
        isDrawing = true;
        paintTarget(pixel);
      }, false);

      pixelGrid.addEventListener("touchmove", (event) => {
        if (!isDrawing) return;
        event.preventDefault();
        const touch = event.changedTouches[0];
        if (touch) paintTarget(document.elementFromPoint(touch.clientX, touch.clientY));
      }, false);

      window.addEventListener("mouseup", () => { isDrawing = false; });
      window.addEventListener("touchend", () => { isDrawing = false; });
      window.addEventListener("touchcancel", () => { isDrawing = false; });
    }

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
