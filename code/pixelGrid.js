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

    pixelGrid.addEventListener("click", (event) => {
      if (event.target.matches(".pixel")) {
        paintPixel(event.target, "black");
      }
    });

    pixelGrid.addEventListener("pointerdown", (event) => {
      if (event.target.matches(".pixel")) {
        if (event.button === 0) {
          paintPixel(event.target, "black");
        } else if (event.button === 2) {
          paintPixel(event.target, "white");
        }
      }
    });

    pixelGrid.addEventListener("pointerover", (event) => {
      if (!event.target.matches(".pixel")) {
        return;
      }

      if (event.buttons & 1) {
        paintPixel(event.target, "black");
      } else if (event.buttons & 2) {
        paintPixel(event.target, "white");
      }
    });

    pixelGrid.addEventListener("contextmenu", (event) => {
      if (event.target.matches(".pixel")) {
        event.preventDefault();
        paintPixel(event.target, "white");
      }
    });
