const query = (selector) => document.querySelector(selector);

let booking = 0;
const bookingStates = [
  {
    title: "Ожидаем событие",
    text: "Создайте бронь на соседнем экране.",
    meta: "",
    action: "Создать бронь",
  },
  {
    title: "✓ Новая бронь",
    text: "ПК 07 · 18:00 — 20:00",
    meta: "Гость · место зарезервировано",
    action: "Отменить бронь",
  },
  {
    title: "↶ Бронь отменена",
    text: "ПК 07 снова доступен",
    meta: "Команда видит изменение статуса",
    action: "Начать заново",
  },
];

query("[data-booking-action]").addEventListener("click", (event) => {
  booking = (booking + 1) % bookingStates.length;
  const state = bookingStates[booking];
  query("[data-booking-title]").textContent = state.title;
  query("[data-booking-text]").textContent = state.text;
  query("[data-booking-meta]").textContent = state.meta;
  query("[data-booking-meta]").hidden = !state.meta;
  event.currentTarget.textContent = state.action;
  query(".booking__ticket").classList.toggle(
    "booking__ticket--booked",
    booking === 1,
  );
});
