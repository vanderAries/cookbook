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

for (const input of document.querySelectorAll('input[name="scale"]')) {
  input.addEventListener("change", () => applyScale(Number(input.value)));
  // Browsers may restore the previous choice after a reload
  if (input.checked) applyScale(Number(input.value));
}
