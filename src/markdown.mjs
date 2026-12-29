// The small Markdown subset used in recipes and section guides.
import { formatAmount, parseAmount } from "./quantity.mjs";

export function escapeHtml(text) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
  return text.replace(/[&<>"]/g, (char) => entities[char]);
}

// Prevents line breaks after one-letter Polish words, after numbers and inside ranges:
// "z cebulą", "10 minut", "12–15"
function bindShortWords(text) {
  return text
    .replace(/(^|[\s(\u00a0])([aiouwz]) (?=\S)/gi, "$1$2\u00a0")
    .replace(/(\d) (?=\p{L})/gu, "$1\u00a0")
    .replace(/(\d)–(?=\d)/g, "$1\u2060–\u2060");
}

export function amountHtml(amount) {
  const { min, max, unit } = amount;
  return `<span class="amount" data-min="${min}" data-max="${max}" data-unit="${unit}">${formatAmount(amount)}</span>`;
}

// linkRecipe(slug) returns the HTML for a [[slug]] link
export function inline(text, linkRecipe = (slug) => slug) {
  return escapeHtml(bindShortWords(text))
    .replace(/\[\[([^\]]+)\]\]/g, (_, slug) => linkRecipe(slug))
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\{([^}]+)\}/g, (_, amount) => amountHtml(parseAmount(amount.replace(/\u2060/g, ""))));
}

// Paragraphs, "- " lists and "### " headings
export function blocks(text) {
  return text
    .trim()
    .split(/\n{2,}/)
    .map((block) => {
      if (block.startsWith("### ")) return `<h4>${inline(block.slice(4))}</h4>`;
      if (!block.startsWith("- ")) return `<p>${inline(block.replace(/\n/g, " "))}</p>`;

      const items = block.replace(/\n\s+/g, " ").split("\n");
      return `<ul>${items.map((item) => `<li>${inline(item.slice(2))}</li>`).join("")}</ul>`;
    })
    .join("\n");
}
