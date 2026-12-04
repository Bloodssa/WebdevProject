// Row of filter pills. Each button carries data-filter; the active one has aria-pressed="true".
export default function FilterTabs(items, active = items[0]) {
  return items
    .map(
      (item) =>
        `<button type="button" class="pill" data-filter="${item}" aria-pressed="${item === active}">${item}</button>`
    )
    .join("");
}