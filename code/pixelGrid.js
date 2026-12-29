const pixelGrid = document.getElementById("pixel-grid");

for (let row = 1; row <= 16; row++) {
  for (let column = 1; column <= 16; column++) {
    const pixel = document.createElement("button");
    pixel.type = "button";
    pixel.className = "pixel";
    pixel.setAttribute("aria-label", `Pixel ${row}, ${column}: wit`);
    pixelGrid.appendChild(pixel);
  }
}

PixelTools.setupDrawing(pixelGrid, document.getElementById("delete-grid"));
