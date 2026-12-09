const workshop = document.querySelector("[data-workshop]");

if (workshop) {
  const query = (selector) => workshop.querySelector(selector);
  const queryAll = (selector) => workshop.querySelectorAll(selector);
  const frameOrigin = location.protocol === "file:" ? "null" : location.origin;

  for (const frame of queryAll("[data-device-frame], [data-demo-frame]")) {
    const isDevice = frame.hasAttribute("data-device-frame");
    const channel = isDevice ? "device-demo" : "workshop-demo";

    function requestHeight() {
      frame.contentWindow?.postMessage(
        `${channel}:measure`,
        frameOrigin === "null" ? "*" : frameOrigin,
      );
    }

    window.addEventListener("message", ({ source, origin, data }) => {
      if (
        source === frame.contentWindow &&
        origin === frameOrigin &&
        data?.type === `${channel}:height` &&
        Number.isSafeInteger(data.height) &&
        data.height > 0
      ) {
        frame.style.height = `${data.height + (isDevice ? 2 : 0)}px`;
      }
    });

    frame.addEventListener("load", requestHeight);
    requestHeight();
  }

  queryAll("[data-scene]").forEach((button) =>
    button.addEventListener("click", () => {
      queryAll("[data-scene]").forEach((sceneButton) =>
        sceneButton.setAttribute(
          "aria-pressed",
          String(sceneButton === button),
        ),
      );
      queryAll("[data-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.panel !== button.dataset.scene;
      });
    }),
  );
}
