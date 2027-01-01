const EndlessRunner = (() => {
  const canvas = document.getElementById("speelveld");
  const title = document.getElementById("editor-title");
  const pixelGrid = document.getElementById("pixel-grid");
  const runnerButton = document.getElementById("endless-runner-button");
  const backgroundButton = document.getElementById("background-button");
  const characterButton = document.getElementById("character-button");

  function showEditor(editorTitle) {
    canvas.classList.remove("runner-mode");
    canvas.setAttribute("aria-labelledby", "editor-title");
    title.textContent = editorTitle;
  }

  function showEndlessRunner() {
    canvas.classList.add("runner-mode");
    canvas.setAttribute("aria-labelledby", "editor-title");
    title.textContent = "ENDLESS RUNNER";
    PixelTools.clearGrid(pixelGrid);
  }

  runnerButton.addEventListener("click", showEndlessRunner);
  backgroundButton.addEventListener("click", () => showEditor("Pixel Editor"));
  characterButton.addEventListener("click", () => showEditor("Pixel Editor"));

  return { showEndlessRunner, showEditor };
})();
