const PixelEditor = (() => {
  const SIZE = 16;
  const pixelGrid = document.getElementById("pixel-grid");
  const colorPicker = document.getElementById("color-picker");
  const editorTitle = document.getElementById("editor-title");
  const backgroundPreview = document.getElementById("game-background");
  const characterPreview = document.getElementById("character-sprite");
  const tabs = {
    character: document.getElementById("character-button"),
    background: document.getElementById("background-button")
  };

  function emptyPixels() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  }

  function defaultCharacter() {
    const pixels = emptyPixels();
    const fill = (top, bottom, left, right, color) => {
      for (let row = top; row <= bottom; row++) {
        for (let column = left; column <= right; column++) {
          pixels[row][column] = color;
        }
      }
    };

    fill(2, 7, 4, 11, "#542d38");
    fill(3, 6, 5, 10, "#e85e61");
    fill(4, 4, 6, 7, "#ffffff");
    fill(4, 4, 9, 10, "#ffffff");
    fill(5, 5, 6, 6, "#172334");
    fill(5, 5, 9, 9, "#172334");
    fill(8, 11, 5, 10, "#542d38");
    fill(8, 10, 6, 9, "#f2ae4b");
    fill(9, 11, 3, 4, "#542d38");
    fill(9, 11, 11, 12, "#542d38");
    fill(12, 14, 5, 7, "#172334");
    fill(12, 14, 8, 10, "#172334");
    fill(15, 15, 4, 7, "#542d38");
    fill(15, 15, 8, 11, "#542d38");
    return pixels;
  }

  function defaultBackground() {
    const pixels = emptyPixels();
    for (let row = 0; row < SIZE; row++) {
      for (let column = 0; column < SIZE; column++) {
        pixels[row][column] =
          row < 10 ? "#7ec8e3" : row < 13 ? "#b6e08a" : "#63b56b";
      }
    }

    const cloud = [
      [2, 2, 5], [2, 3, 4], [2, 4, 5],
      [6, 7, 10], [6, 8, 9], [6, 9, 10]
    ];
    cloud.forEach(([row, left, right]) => {
      for (let column = left; column <= right; column++) {
        pixels[row][column] = "#ffffff";
      }
    });

    for (let column = 0; column < SIZE; column++) {
      if (column % 4 < 2) pixels[12][column] = "#8bcf75";
      if (column % 3 === 0) pixels[14][column] = "#4c9f5d";
    }
    return pixels;
  }

  function clonePixels(pixels) {
    return pixels.map((row) => row.slice());
  }

  function createPixelGrid() {
    for (let row = 0; row < SIZE; row++) {
      for (let column = 0; column < SIZE; column++) {
        const pixel = document.createElement("button");
        pixel.type = "button";
        pixel.className = "pixel";
        pixel.dataset.label = `Pixel ${row + 1}, ${column + 1}`;
        pixel.setAttribute("aria-label", `${pixel.dataset.label}: leeg`);
        pixelGrid.appendChild(pixel);
      }
    }
  }

  function renderPixels(container, pixels) {
    const fragment = document.createDocumentFragment();
    pixels.forEach((row) => {
      row.forEach((color) => {
        const pixel = document.createElement("span");
        if (color) pixel.style.backgroundColor = color;
        fragment.appendChild(pixel);
      });
    });
    while (container.firstChild) container.removeChild(container.firstChild);
    container.appendChild(fragment);
  }

  const defaults = {
    character: defaultCharacter(),
    background: defaultBackground()
  };
  const assets = {
    character: clonePixels(defaults.character),
    background: clonePixels(defaults.background)
  };
  let activeAsset = "character";

  function readEditorPixels() {
    const pixels = Array.from(pixelGrid.querySelectorAll(".pixel"));
    return Array.from({ length: SIZE }, (_, row) =>
      pixels.slice(row * SIZE, (row + 1) * SIZE).map((pixel) => pixel.dataset.color || null)
    );
  }

  function loadAsset(name) {
    const pixels = pixelGrid.querySelectorAll(".pixel");
    let index = 0;
    assets[name].forEach((row) => {
      row.forEach((color) => {
        PixelTools.paintPixel(pixels[index], color);
        index++;
      });
    });
  }

  function renderPreviews() {
    renderPixels(backgroundPreview, assets.background);
    renderPixels(characterPreview, assets.character);
  }

  function saveActiveAsset() {
    assets[activeAsset] = readEditorPixels();
  }

  function selectAsset(name) {
    if (name !== "character" && name !== "background") {
      throw new Error(`Onbekend ontwerp: ${name}`);
    }

    saveActiveAsset();
    activeAsset = name;
    loadAsset(activeAsset);
    tabs.character.setAttribute("aria-selected", String(activeAsset === "character"));
    tabs.background.setAttribute("aria-selected", String(activeAsset === "background"));
    editorTitle.textContent = `Pixel Editor: ${activeAsset === "character" ? "Personage" : "Achtergrond"}`;
  }

  function updatePreview() {
    saveActiveAsset();
    renderPreviews();
  }

  function resetActiveAsset() {
    assets[activeAsset] = clonePixels(defaults[activeAsset]);
    loadAsset(activeAsset);
    renderPreviews();
  }

  createPixelGrid();
  loadAsset(activeAsset);
  renderPreviews();
  PixelTools.setupDrawing(pixelGrid, colorPicker, updatePreview);

  tabs.character.addEventListener("click", () => selectAsset("character"));
  tabs.background.addEventListener("click", () => selectAsset("background"));
  document.getElementById("delete-grid").addEventListener("click", resetActiveAsset);

  return {
    getActiveAsset: () => activeAsset,
    getPixels: (name) => clonePixels(name ? assets[name] : readEditorPixels()),
    resetActiveAsset,
    selectAsset
  };
})();
