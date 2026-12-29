// Recalculates amounts and the brick stack for the chosen batch size.
function applyScale(factor) {
  for (const element of document.querySelectorAll(".amount[data-unit]")) {
    const { min, max, unit } = element.dataset;
    element.textContent = formatAmount({ min: Number(min), max: Number(max), unit }, factor);
  }

  const stack = document.querySelector(".stack");
  if (!stack) return;

  const brick = stack.firstElementChild;
  const count = Number(stack.dataset.count) * factor;
  stack.replaceChildren(...Array.from({ length: count }, () => brick.cloneNode()));
}

// Leaves only matching recipes and the sections that contain them.
function applySearch(query) {
  const searching = query.trim() !== "";
  document.body.classList.toggle("searching", searching);

  let found = 0;
  for (const item of document.querySelectorAll("[data-search]")) {
    item.hidden = searching && !matchesQuery(item.dataset.search, query);
    if (!item.hidden) found += 1;
  }
  for (const section of document.querySelectorAll(".group, .chapter")) {
    section.hidden = searching && !section.querySelector("[data-search]:not([hidden])");
  }
  document.querySelector(".search__status").textContent =
    searching && !found ? "Brak przepisów pasujących do wyszukiwania." : "";
}

const searchInput = document.querySelector(".search input");
if (searchInput) {
  searchInput.addEventListener("input", () => applySearch(searchInput.value));
  // Browsers restore the query when returning from a recipe
  window.addEventListener("pageshow", () => applySearch(searchInput.value));
}

for (const input of document.querySelectorAll('input[name="scale"]')) {
  input.addEventListener("change", () => applyScale(Number(input.value)));
  // Browsers may restore the previous choice after a reload
  if (input.checked) applyScale(Number(input.value));
}
