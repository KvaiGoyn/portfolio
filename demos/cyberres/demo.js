const query = (selector) => document.querySelector(selector);

const mapPool = [
  "Mirage",
  "Inferno",
  "Nuke",
  "Ancient",
  "Anubis",
  "Dust II",
  "Vertigo",
];
const bans = [];
let match = false;
const matchStart = query("[data-match-start]");
const undo = query("[data-veto-undo]");
const maps = query("[data-veto-maps]");

maps.innerHTML = mapPool
  .map(
    (name, index) => `
      <button
        class="map-veto__map"
        type="button"
        data-map="${index}"
        aria-label="Исключить ${name}"
      >
        <span class="map-veto__art" aria-hidden="true"><span></span><span></span><span></span></span>
        <strong class="map-veto__name">${name}</strong>
        <span class="map-veto__state">Исключить</span>
      </button>
    `,
  )
  .join("");

function renderVeto() {
  const remaining = mapPool.filter((_, index) => !bans.includes(index));
  const ready = remaining.length === 1;
  const team = bans.length % 2 === 0 ? "A" : "B";

  maps.querySelectorAll("[data-map]").forEach((button) => {
    const mapIndex = Number(button.dataset.map);
    const banIndex = bans.indexOf(mapIndex);
    const banned = banIndex !== -1;
    button.disabled = banned || ready || match;
    button.classList.toggle("map-veto__map--banned", banned);
    button.classList.toggle("map-veto__map--picked", ready && !banned);
    button.querySelector(".map-veto__state").textContent = banned
      ? `Бан · команда ${banIndex % 2 === 0 ? "A" : "B"}`
      : ready
        ? "Карта матча"
        : "Исключить";
  });

  query("[data-veto-progress]").textContent = `${bans.length} / 6`;
  query("[data-veto-turn]").textContent = match
    ? `Вето завершено. Матч на ${remaining[0]}`
    : ready
      ? `Выбрана ${remaining[0]}. Можно запускать матч.`
      : `Ход команды ${team} — исключите карту`;
  query("[data-match-map]").textContent = ready
    ? `${remaining[0]} · BO1`
    : "BO1 · 5 × 5";
  query("[data-match-score]").textContent = match ? "0 : 0" : "VS";
  query("[data-match-status]").textContent = match
    ? "Матч запущен"
    : ready
      ? "Команды готовы к старту"
      : "Команды выбирают карту";
  query("[data-match-scene]").classList.toggle(
    "match__scene--live",
    match,
  );
  document.querySelectorAll(".match__team").forEach((teamElement, index) =>
    teamElement.classList.toggle(
      "match__team--turn",
      !ready && index === bans.length % 2,
    ),
  );
  query("[data-veto-history]").innerHTML = bans
    .map(
      (index, turn) => `
        <li class="map-veto__history-item">
          <span class="map-veto__history-team">${turn % 2 === 0 ? "A" : "B"}</span>
          <del class="map-veto__history-map">${mapPool[index]}</del>
        </li>
      `,
    )
    .join("");
  undo.disabled = bans.length === 0 || match;
  matchStart.disabled = !ready || match;
  matchStart.textContent = match
    ? "Матч запущен"
    : ready
      ? `Запустить на ${remaining[0]}`
      : "Сначала завершите вето";
}

maps.addEventListener("click", (event) => {
  const button = event.target.closest("[data-map]");
  if (!button || button.disabled || match || bans.length >= 6) return;
  bans.push(Number(button.dataset.map));
  renderVeto();
  if (bans.length === 6) matchStart.focus();
  else maps.querySelector("button:not(:disabled)")?.focus();
});

undo.addEventListener("click", () => {
  if (!match && bans.length) {
    const restored = bans.pop();
    renderVeto();
    maps.querySelector(`[data-map="${restored}"]`).focus();
  }
});

query("[data-veto-reset]").addEventListener("click", () => {
  match = false;
  bans.length = 0;
  renderVeto();
  maps.querySelector("button").focus();
});

matchStart.addEventListener("click", () => {
  if (bans.length !== 6 || match) return;
  match = true;
  renderVeto();
  query("[data-veto-reset]").focus();
});

renderVeto();
