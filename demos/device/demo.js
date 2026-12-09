const devices = [
  {
    id: "headset",
    name: "HyperX Cloud III S WL",
    image: "../../assets/device-service/hyperx-cloud-iii-s-wl.png",
    specs: ["Беспроводная", "53 мм", "DTS:X"],
  },
  {
    id: "controller",
    name: "DualSense",
    image: "../../assets/device-service/dualsense.png",
    specs: ["PS5", "Тактильная отдача", "Адаптивные триггеры"],
  },
];
const quantities = { headset: 0, controller: 0 };
const demo = document.querySelector(".catalog-demo-page");
const $ = (selector) => demo.querySelector(selector);
let filter = "all";

function render() {
  $("#catalog").innerHTML = devices
    .filter((device) => filter === "all" || device.id === filter)
    .map(
      (device) => `
        <article class="device-card ${quantities[device.id] ? "device-card--selected" : ""}">
          <button
            class="device-card__image"
            type="button"
            data-details="${device.id}"
            aria-label="Подробнее: ${device.name}"
          >
            <img src="${device.image}" alt="${device.name}" loading="lazy">
          </button>
          <div class="device-card__content">
            <h3 class="device-card__name">${device.name}</h3>
            <ul class="device-card__specs">
              ${device.specs.map((spec) => `<li class="device-card__spec">${spec}</li>`).join("")}
            </ul>
            <div class="device-card__bottom">
              <span class="device-card__availability">в наличии · 2</span>
              <div class="device-card__quantity" role="group" aria-label="Количество: ${device.name}">
                <button
                  class="device-card__quantity-button"
                  type="button"
                  data-id="${device.id}"
                  data-delta="-1"
                  aria-label="Убрать ${device.name}"
                  ${quantities[device.id] === 0 ? "disabled" : ""}
                >−</button>
                <output class="device-card__quantity-value">${quantities[device.id]}</output>
                <button
                  class="device-card__quantity-button"
                  type="button"
                  data-id="${device.id}"
                  data-delta="1"
                  aria-label="Добавить ${device.name}"
                  ${quantities[device.id] === 2 ? "disabled" : ""}
                >+</button>
              </div>
            </div>
          </div>
        </article>
      `,
    )
    .join("");
  $("[data-basket-summary]").textContent =
    devices
      .filter((device) => quantities[device.id])
      .map((device) => `${device.name} × ${quantities[device.id]}`)
      .join(" · ") || "Устройства пока не выбраны";
  $("[data-checkout]").disabled = !Object.values(quantities).some(Boolean);
}

demo.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.filter) {
    filter = button.dataset.filter;
    demo
      .querySelectorAll("[data-filter]")
      .forEach((filterButton) =>
        filterButton.setAttribute(
          "aria-pressed",
          String(filterButton === button),
        ),
      );
    render();
  }
  if (button.dataset.delta) {
    const id = button.dataset.id;
    quantities[id] = Math.max(
      0,
      Math.min(2, quantities[id] + Number(button.dataset.delta)),
    );
    render();
    demo
      .querySelector(`[data-id="${id}"]:not(:disabled)`)
      ?.focus();
  }
  if (button.dataset.details) {
    const device = devices.find(
      (candidate) => candidate.id === button.dataset.details,
    );
    $(`[data-detail-name]`).textContent = device.name;
    $(`[data-detail-image]`).src = device.image;
    $(`[data-detail-image]`).alt = device.name;
    $(`[data-detail-specs]`).textContent = device.specs.join(" · ");
    $("[data-device-dialog]").showModal();
  }
  if (button.hasAttribute("data-dialog-close")) {
    $("[data-device-dialog]").close();
  }
  if (button.hasAttribute("data-checkout")) {
    if (!Object.values(quantities).some(Boolean)) return;
    $(".device-basket").hidden = true;
    $("#catalog").hidden = true;
    $(".catalog-filters").hidden = true;
    $("[data-order-confirmation]").hidden = false;
  }
});

render();

if (window.parent !== window) {
  const parentOrigin = location.protocol === "file:" ? "null" : location.origin;

  function reportHeight() {
    window.parent.postMessage(
      {
        type: "device-demo:height",
        height: Math.ceil(demo.getBoundingClientRect().height),
      },
      parentOrigin === "null" ? "*" : parentOrigin,
    );
  }

  window.addEventListener("message", ({ source, origin, data }) => {
    if (
      source === window.parent &&
      origin === parentOrigin &&
      data === "device-demo:measure"
    ) {
      reportHeight();
    }
  });

  if (window.ResizeObserver) {
    new ResizeObserver(reportHeight).observe(demo, { box: "border-box" });
  }
}
