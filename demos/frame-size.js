if (window.parent !== window) {
  const parentOrigin = location.protocol === "file:" ? "null" : location.origin;
  const content = document.querySelector("main");

  function reportHeight() {
    window.parent.postMessage(
      {
        type: "workshop-demo:height",
        height: Math.ceil(content.getBoundingClientRect().height),
      },
      parentOrigin === "null" ? "*" : parentOrigin,
    );
  }

  window.addEventListener("message", ({ source, origin, data }) => {
    if (
      source === window.parent &&
      origin === parentOrigin &&
      data === "workshop-demo:measure"
    ) {
      reportHeight();
    }
  });

  if (window.ResizeObserver) {
    new ResizeObserver(reportHeight).observe(content, { box: "border-box" });
  }
}
