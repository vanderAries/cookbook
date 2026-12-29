// ---------- batch size ----------

// Recalculates amounts, nutrition of the whole batch and the brick stack for the chosen batch size
function applyScale(factor) {
  for (const element of document.querySelectorAll(".amount[data-unit]")) {
    const { min, max, unit } = element.dataset;
    element.textContent = formatAmount({ min: Number(min), max: Number(max), unit }, factor);
  }

  for (const cell of document.querySelectorAll(".nutrition [data-total]")) {
    cell.textContent = formatNutrient(Number(cell.dataset.total) * factor, cell.dataset.unit);
  }

  const stack = document.querySelector(".stack");
  if (!stack) return;

  const brick = stack.firstElementChild;
  const count = Number(stack.dataset.count) * factor;
  stack.replaceChildren(...Array.from({ length: count }, () => brick.cloneNode()));
}

function setUpScale() {
  for (const input of document.querySelectorAll('input[name="scale"]')) {
    input.addEventListener("change", () => applyScale(Number(input.value)));
    // Browsers may restore the previous choice after a reload
    if (input.checked) applyScale(Number(input.value));
  }
}

// ---------- tabs ----------

// On narrow screens the tabs scroll sideways, so the current one is brought into view
function centerCurrentTab() {
  const tabs = document.querySelector(".tabs");
  const current = tabs.querySelector("[aria-current]");
  tabs.scrollLeft = current.offsetLeft - (tabs.clientWidth - current.offsetWidth) / 2;
}

// ---------- search ----------

function createElement(tag, className, text = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function createOption({ recipe, ingredients }, index, root) {
  const option = createElement("a", "option");
  option.id = `wynik-${index}`;
  option.href = `${root}przepisy/${recipe.slug}.html`;
  option.tabIndex = -1;
  option.setAttribute("role", "option");

  const title = createElement("span", "option__title");
  if (recipe.css) title.append(createElement("span", `brick brick--mini ${recipe.css}`));
  title.append(recipe.title);

  const reason = ingredients.length ? `Składniki: ${ingredients.join(", ")}` : recipe.section;
  option.append(title, createElement("span", "option__meta", reason));
  return option;
}

function setUpSearch(search) {
  const input = search.querySelector("input");
  const list = search.querySelector(".options");
  const status = search.querySelector(".search__status");
  let active = -1;

  const setActive = (index) => {
    active = index;
    [...list.children].forEach((option, i) => option.setAttribute("aria-selected", String(i === active)));
    if (active < 0) input.removeAttribute("aria-activedescendant");
    else input.setAttribute("aria-activedescendant", list.children[active].id);
    list.children[active]?.scrollIntoView({ block: "nearest" });
  };

  const close = () => {
    list.hidden = true;
    status.textContent = "";
    input.setAttribute("aria-expanded", "false");
    setActive(-1);
  };

  const update = () => {
    const results = searchRecipes(SEARCH_INDEX, input.value);
    list.replaceChildren(...results.map((result, index) => createOption(result, index, search.dataset.root)));
    list.hidden = !results.length;
    input.setAttribute("aria-expanded", String(results.length > 0));
    status.textContent = input.value.trim() && !results.length ? "Brak pasujących przepisów" : "";
    setActive(-1);
  };

  input.addEventListener("input", update);
  input.addEventListener("focus", update);
  // Keeps focus in the input, so the list does not close before the click lands
  list.addEventListener("mousedown", (event) => event.preventDefault());
  search.addEventListener("focusout", (event) => {
    if (!search.contains(event.relatedTarget)) close();
  });

  input.addEventListener("keydown", (event) => {
    const count = list.hidden ? 0 : list.children.length;
    if (event.key === "Escape") close();
    if (!count) return;

    if (event.key === "ArrowDown") setActive((active + 1) % count);
    else if (event.key === "ArrowUp") setActive(active <= 0 ? count - 1 : active - 1);
    else if (event.key === "Enter") list.children[Math.max(active, 0)].click();
    else return;
    event.preventDefault();
  });
}

// ---------- start ----------

function setUpPage() {
  setUpScale();
  const search = document.querySelector(".search");
  if (search) setUpSearch(search);
}
