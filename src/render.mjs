// HTML of every page.
import { amountHtml, blocks, escapeHtml, inline } from "./markdown.mjs";
import { BRICK_TYPES } from "./parse.mjs";
import { formatAmount } from "./quantity.mjs";
import { normalize } from "./search.mjs";

const BOOK_TITLE = "Książka kucharska";
const ML_PER_STUD = 62.5;
const SCALES = [0.5, 1, 2, 3];

const BRICK_INFO = {
  danie: { css: "dish", group: "Całe dania", text: "wystarczy podgrzać" },
  sos: { css: "sauce", group: "Sosy", text: "do makaronu, ryżu, kaszy" },
  białko: { css: "protein", group: "Białko", text: "mięso, ryby, strączki" },
  dodatek: { css: "side", group: "Dodatki", text: "ryż, kasza, puree" },
  warzywa: { css: "veg", group: "Warzywa", text: "gotowa porcja do talerza" },
  bulion: { css: "stock", group: "Buliony", text: "baza zupy albo sosu" },
};

function page({ title, root, demo, body }) {
  const banner = demo ? '<p class="demo">Podgląd na przykładowych przepisach</p>' : "";
  return `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="${root}style.css">
</head>
<body>
${banner}
${body}
<script src="${root}app.js"></script>
</body>
</html>
`;
}

function miniBrick(type) {
  return `<span class="brick brick--mini ${BRICK_INFO[type].css}" aria-hidden="true"></span>`;
}

function bricksText({ count, size }) {
  return `${count} × ${size}\u00a0ml`;
}

// ---------- home ----------

function brickWall(recipes) {
  const bricks = BRICK_TYPES.map((type) => {
    const { css, group, text } = BRICK_INFO[type];
    const filled = recipes.some((recipe) => recipe.bricks?.type === type);
    const tag = filled ? "a" : "div";
    const href = filled ? ` href="#${css}"` : "";
    return `<li><${tag} class="brick brick--label ${css}"${href}><b>${group}</b><span>${text}</span></${tag}></li>`;
  });
  return `<ul class="wall">${bricks.join("")}</ul>`;
}

// Title, brick type and ingredients
function searchText({ title, bricks, ingredients }) {
  const names = ingredients.flatMap((group) => group.items.map((item) => item.name));
  const type = bricks ? [bricks.type, BRICK_INFO[bricks.type].group] : [];
  return normalize([title, ...type, ...names].join(" "));
}

function recipeRow(recipe) {
  const { bricks } = recipe;
  const amount = bricks ? bricksText(bricks) : formatAmount(recipe.yield.amount);
  return `<li data-search="${escapeHtml(searchText(recipe))}"><a class="row" href="przepisy/${recipe.slug}.html">
<span class="row__title">${bricks ? miniBrick(bricks.type) : ""}${escapeHtml(recipe.title)}</span>
<span class="row__meta">${amount}</span>
<span class="row__meta">${recipe.workTime} pracy</span>
</a></li>`;
}

function recipeList(recipes) {
  return `<ul class="rows">${recipes.map(recipeRow).join("")}</ul>`;
}

function groupedRecipes(recipes) {
  return BRICK_TYPES.map((type) => {
    const group = recipes.filter((recipe) => recipe.bricks?.type === type);
    if (!group.length) return "";
    const { css, group: name } = BRICK_INFO[type];
    return `<section class="group" id="${css}"><h3>${name}</h3>${recipeList(group)}</section>`;
  }).join("");
}

function homeSection(section, allRecipes) {
  const recipes = allRecipes.filter((recipe) => recipe.section === section.id);
  const freezer = section.id === "mrozenie";
  const empty = '<p class="empty">Brak przepisów w tym dziale.</p>';
  const guide = section.guide
    ? `<details class="guide"><summary>${escapeHtml(section.guideTitle)}</summary><div class="guide__body">${blocks(section.guide)}</div></details>`
    : "";

  return `<section class="chapter" aria-labelledby="${section.id}">
<div class="chapter__head">
<h2 id="${section.id}">${inline(section.title)}</h2>
<div>
<p class="lead">${inline(section.lead)}</p>
${freezer ? "" : recipes.length ? recipeList(recipes) : empty}
</div>
</div>
${freezer ? brickWall(recipes) + (recipes.length ? groupedRecipes(recipes) : empty) : ""}
${guide}
</section>`;
}

export function renderHome({ recipes, sections, demo }) {
  const links = sections.map(({ id, title }) => `<li><a href="#${id}">${escapeHtml(title)}</a></li>`);
  const search = `<div class="search" role="search">
<label for="szukaj">Szukaj po nazwie lub składniku</label>
<input id="szukaj" type="search" autocomplete="off" spellcheck="false">
<p class="search__status" role="status"></p>
</div>`;
  const body = `<header class="masthead"><h1>${BOOK_TITLE}</h1>${recipes.length ? search : ""}<nav aria-label="Działy"><ul>${links.join("")}</ul></nav></header>
<main>${sections.map((section) => homeSection(section, recipes)).join("\n")}</main>`;
  return page({ title: BOOK_TITLE, root: "", demo, body });
}

// ---------- recipe ----------

// Half of an odd number of pieces makes no sense, half of a single cake or loaf does
function isUsefulScale({ min, max, unit }, scale) {
  const whole = [min, max].every((value) => Number.isInteger(value * scale));
  return whole || max === 1 || ["g", "ml"].includes(unit);
}

function yieldPanel({ bricks, yield: result }) {
  const base = bricks?.count;
  const amount = bricks ? { min: base, max: base, unit: "kostka" } : result.amount;

  const options = SCALES.filter((scale) => isUsefulScale(amount, scale)).map((scale) => {
    const label = bricks
      ? `${base * scale}<span class="sr"> kostek</span>`
      : formatAmount(amount, scale);
    const checked = scale === 1 ? " checked" : "";
    return `<label><input type="radio" name="scale" value="${scale}"${checked}><span>${label}</span></label>`;
  });

  const studs = bricks ? Math.max(1, Math.round(bricks.size / ML_PER_STUD)) : 0;
  const brick = bricks
    ? `<span class="brick ${BRICK_INFO[bricks.type].css}" style="--studs:${studs}"></span>`
    : "";
  const stack = bricks
    ? `<div class="stack" data-count="${base}" aria-hidden="true">${brick.repeat(base)}</div>`
    : "";

  const legend = bricks
    ? `Kostki po ${bricks.size}\u00a0ml`
    : `Ilość${result.note ? `, ${inline(result.note)}` : ""}`;

  return `<div class="yield">
<fieldset class="scale"><legend>${legend}</legend><div class="scale__options">${options.join("")}</div></fieldset>
${stack}
</div>`;
}

function ingredientItem({ amount, name, note }) {
  const shown = typeof amount === "string" ? `<span class="amount">${amount}</span>` : amountHtml(amount);
  const details = note ? `<span class="note">, ${inline(note)}</span>` : "";
  return `<li><label><input type="checkbox"><span class="ingredient">${shown}<span>${inline(name)}${details}</span></span></label></li>`;
}

function ingredientGroup({ name, items }) {
  const heading = name ? `<h3>${escapeHtml(name)}</h3>` : "";
  return `${heading}<ul class="ingredients">${items.map(ingredientItem).join("")}</ul>`;
}

function sourceHtml(source) {
  if (!/^https?:\/\//.test(source)) return escapeHtml(source);
  return `<a href="${escapeHtml(source)}">${escapeHtml(new URL(source).hostname.replace(/^www\./, ""))}</a>`;
}

function setItem({ name, text }, link) {
  const parts = text.split(" + ").map((part, index) => {
    const plus = index ? '<span class="plus">+</span> ' : "";
    return `<span class="part">${plus}${inline(part, link)}</span>`;
  });
  return `<li><h3>${escapeHtml(name)}</h3><p>${parts.join(" ")}</p></li>`;
}

export function renderRecipe(recipe, { recipes, sections, demo }) {
  const bySlug = new Map(recipes.map((item) => [item.slug, item]));
  const section = sections.find((item) => item.id === recipe.section);
  const link = (slug) => {
    const target = bySlug.get(slug);
    const css = target.bricks ? `chip ${BRICK_INFO[target.bricks.type].css}` : "";
    const current = slug === recipe.slug ? ' aria-current="page"' : "";
    return `<a class="${css}" href="${slug}.html"${current}>${escapeHtml(target.title)}</a>`;
  };

  // A set is written once and shown on every recipe it uses
  const sets = recipes
    .flatMap((item) => item.sets.map((set) => ({ ...set, owner: item.slug })))
    .filter((set) => set.owner === recipe.slug || set.text.includes(`[[${recipe.slug}]]`));

  const block = (id, title, content) =>
    content ? `<section class="block" aria-labelledby="${id}"><h2 id="${id}">${title}</h2>${content}</section>` : "";

  const details = (items) => {
    const rows = items.map(({ name, text }) => `<div><dt>${name}</dt><dd>${inline(text, link)}</dd></div>`);
    return rows.length ? `<dl class="details">${rows.join("")}</dl>` : "";
  };

  const body = `<nav class="crumbs" aria-label="Nawigacja"><a href="../index.html">${BOOK_TITLE}</a> / <a href="../index.html#${section.id}">${escapeHtml(section.title)}</a></nav>
<main class="recipe ${recipe.bricks ? BRICK_INFO[recipe.bricks.type].css : ""}">
<header class="recipe__head">
<div>
<h1>${inline(recipe.title)}</h1>
<p class="lead">${inline(recipe.lead.replace(/\n/g, " "), link)}</p>
<dl class="facts">
<div><dt>Praca</dt><dd>${recipe.workTime}</dd></div>
<div><dt>Całość</dt><dd>${recipe.totalTime}</dd></div>
<div><dt>Źródło</dt><dd>${sourceHtml(recipe.source)}</dd></div>
</dl>
${recipe.tested ? "" : '<p class="untested">Przepis jeszcze niewypróbowany</p>'}
</div>
${yieldPanel(recipe)}
</header>
<div class="cook">
<section class="cook__ingredients" aria-labelledby="skladniki"><h2 id="skladniki">Składniki</h2>${recipe.ingredients.map(ingredientGroup).join("")}</section>
<section aria-labelledby="przygotowanie"><h2 id="przygotowanie">Przygotowanie</h2><ol class="steps">${recipe.steps.map((step) => `<li>${inline(step, link)}</li>`).join("")}</ol></section>
</div>
${block("inne-sposoby", "Inne sposoby", details(recipe.methods))}
${block("przechowywanie", "Przechowywanie", details(recipe.storage))}
${block("mrozenie", "Mrożenie", details(recipe.freezing))}
${block("zestawy", "Zestawy", sets.length ? `<ul class="sets">${sets.map((set) => setItem(set, link)).join("")}</ul>` : "")}
${block("uwagi", "Uwagi", recipe.notes.length ? `<ul class="notes">${recipe.notes.map((note) => `<li>${inline(note, link)}</li>`).join("")}</ul>` : "")}
</main>`;

  return page({ title: `${recipe.title} — ${BOOK_TITLE}`, root: "../", demo, body });
}
