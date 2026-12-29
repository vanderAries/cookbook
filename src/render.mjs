// HTML of every page.
import { amountHtml, blocks, escapeHtml, inline } from "./markdown.mjs";
import { BRICK_TYPES } from "./parse.mjs";
import { formatAmount, formatNutrient } from "./quantity.mjs";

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

// The first section opens as the front page
function sectionFile(section, sections) {
  return section === sections[0] ? "index.html" : `${section.id}.html`;
}

function masthead({ root, section, book, small }) {
  const { recipes, sections } = book;
  const current = small ? "true" : "page";
  const tabs = sections.map((item) => {
    const state = item === section ? ` aria-current="${current}"` : "";
    return `<li><a href="${root}${sectionFile(item, sections)}"${state}>${escapeHtml(item.tab)}</a></li>`;
  });
  const search = `<div class="search" role="search" data-root="${root}">
<label for="szukaj">Szukaj po nazwie lub składniku</label>
<input id="szukaj" type="text" enterkeyhint="search" role="combobox" aria-expanded="false" aria-controls="wyniki" aria-autocomplete="list" autocomplete="off" spellcheck="false">
<div class="options" id="wyniki" role="listbox" aria-label="Pasujące przepisy" hidden></div>
<p class="search__status" role="status"></p>
</div>`;

  return `<header class="masthead${small ? " masthead--small" : ""}">
<p class="masthead__title"><a href="${root}index.html">${BOOK_TITLE}</a></p>
${recipes.length ? search : ""}
<nav class="tabs" aria-label="Działy"><ul>${tabs.join("")}</ul></nav>
</header>`;
}

function documentHtml({ title, head, body }) {
  return `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
${head}
</head>
<body>
${body}
</body>
</html>
`;
}

// One file of the folder version
export function renderPage({ path, title, body }) {
  const root = path.includes("/") ? "../" : "";
  return documentHtml({
    title,
    head: `<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${root}icon-192.png">
<link rel="manifest" href="${root}manifest.webmanifest">
<link rel="stylesheet" href="${root}style.css">`,
    body: `${body}\n<script src="${root}app.js"></script>`,
  });
}

// "<" is escaped, so the data cannot close the script element
const scriptData = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");

// The whole book in one file for phones. Pages are switched by the address after "#",
// photos (file name -> data URI) are stored once and put in by the script.
export function renderSingleFile({ pages, photos, styles, script }) {
  const entries = pages.map(({ path, title, body }) => {
    const html = body
      .replace(/href="(?!https?:|#)([^"]+)"/g, (_, href) => `href="#${new URL(href, `file:///${path}`).pathname.slice(1)}"`)
      .replace(/data-root="[^"]*"/, 'data-root="#"')
      .replace(/ src="(?:\.\.\/)?zdjecia\/([^"]+)"/g, ' data-photo="$1"');
    return [path, { title, html }];
  });
  return documentHtml({
    title: BOOK_TITLE,
    head: `<style>${styles}</style>`,
    body: `<div id="page"></div>
<script>
const PAGES = ${scriptData(Object.fromEntries(entries))};
const PHOTOS = ${scriptData(photos)};
${script}</script>`,
  });
}

function miniBrick(type) {
  return `<span class="brick brick--mini ${BRICK_INFO[type].css}" aria-hidden="true"></span>`;
}

function bricksText({ count, size }) {
  return `${count} × ${size}\u00a0ml`;
}

// ---------- section ----------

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

// Small photo in the list; a drawn pot when the recipe has none
function thumbnail({ photo }) {
  if (photo) return `<img class="thumb" src="zdjecia/${photo.file}" alt="" width="60" height="60" loading="lazy">`;
  return `<svg class="thumb" viewBox="0 0 60 60" aria-hidden="true"><path d="M17 28h26v13a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4zM12 32h5M43 32h5M15 24h30M30 24v-4"/></svg>`;
}

function recipeRow(recipe) {
  const { bricks } = recipe;
  const amount = bricks ? bricksText(bricks) : formatAmount(recipe.yield.amount);
  return `<li><a class="row" href="przepisy/${recipe.slug}.html">
${thumbnail(recipe)}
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
    return `<section class="group" id="${css}"><h2>${name}</h2>${recipeList(group)}</section>`;
  }).join("");
}

export function renderSection(section, book) {
  const recipes = book.recipes.filter((recipe) => recipe.section === section.id);
  const freezer = section.id === "mrozenie";
  const empty = '<p class="empty">Brak przepisów w tym dziale.</p>';
  const guide = section.guide
    ? `<details class="guide"><summary>${escapeHtml(section.guideTitle)}</summary><div class="guide__body">${blocks(section.guide)}</div></details>`
    : "";

  const body = `${masthead({ root: "", section, book })}
<main>
<div class="section__head">
<h1>${inline(section.title)}</h1>
<div>
<p class="lead">${inline(section.lead)}</p>
${freezer ? "" : recipes.length ? recipeList(recipes) : empty}
</div>
</div>
${freezer ? brickWall(recipes) + (recipes.length ? groupedRecipes(recipes) : empty) : ""}
${guide}
</main>`;
  return { path: sectionFile(section, book.sections), title: `${section.title} — ${BOOK_TITLE}`, body };
}

// Data for the search box
export function searchIndex({ recipes, sections }) {
  return recipes.map(({ slug, title, section, bricks, ingredients }) => {
    const info = bricks && BRICK_INFO[bricks.type];
    return {
      slug,
      title,
      section: sections.find((item) => item.id === section).title,
      css: info?.css,
      keywords: bricks ? `${bricks.type} ${info.group}` : "",
      ingredients: ingredients.flatMap((group) => group.items.map((item) => item.name)),
    };
  });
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

function photoHtml({ photo, title }) {
  if (!photo) return "";
  return `<figure class="photo"><img src="../zdjecia/${photo.file}" alt="${escapeHtml(title)}"><figcaption>Zdjęcie: ${escapeHtml(photo.credit)}</figcaption></figure>`;
}

function sourceHtml({ url, title }) {
  if (!url) return `<div class="facts__source"><dt>Źródło</dt><dd>${escapeHtml(title)}</dd></div>`;

  const site = new URL(url).hostname.replace(/^www\./, "");
  const link = `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(title)}</a>`;
  return `<div class="facts__source"><dt>Oryginał na ${escapeHtml(site)}</dt><dd>${link}</dd></div>`;
}

const NUTRIENT_ROWS = [
  { column: "kcal", name: "Energia", unit: "kcal" },
  { column: "protein", name: "Białko" },
  { column: "fat", name: "Tłuszcz" },
  { column: "saturated", name: "w tym nasycone", part: true },
  { column: "carbs", name: "Węglowodany" },
  { column: "sugars", name: "w tym cukry", part: true },
  { column: "freeSugars", name: "w tym cukry dodane", part: true },
  { column: "fibre", name: "Błonnik" },
];
const RISK_NAMES = { saturated: "tłuszczów nasyconych", freeSugars: "cukrów dodanych" };

function warningItem({ column, share, high, sources }) {
  const label = `${high ? "Dużo" : "Sporo"} ${RISK_NAMES[column]}`;
  const text = `${Math.round(share * 100)}% energii, a zaleca się najwyżej 10%. Najwięcej z: ${sources.join(", ")}.`;
  return `<li><strong class="risk${high ? " risk--high" : ""}">${label}</strong> ${inline(text)}</li>`;
}

function energySplitHtml(split) {
  const segments = split.map(({ column, percent }) => `<span class="split--${column}" style="flex-grow:${percent}"></span>`);
  const labels = split.map(({ column, percent }) => {
    const { name } = NUTRIENT_ROWS.find((row) => row.column === column);
    return `<li class="split--${column}">${name} <b>${percent}%</b></li>`;
  });
  return `<div class="split">
<h3>Skąd pochodzi energia</h3>
<div class="split__bar" aria-hidden="true">${segments.join("")}</div>
<ul>${labels.join("")}</ul>
</div>`;
}

function nutritionHtml({ nutrition, yield: result }) {
  if (!nutrition) return "";
  const { portion, total, split, warnings } = nutrition;

  const row = ({ column, name, part, unit = "g" }) => {
    const value = total[column];
    const whole = `<td data-total="${value}" data-unit="${unit}">${formatNutrient(value, unit)}</td>`;
    return `<tr${part ? ' class="part-of"' : ""}><th scope="row">${name}</th><td>${formatNutrient(value / portion.count, unit)}</td>${portion.whole ? whole : ""}</tr>`;
  };
  const wholeHead = portion.whole ? `<th scope="col">Całość, ${amountHtml(result.amount)}</th>` : "";
  const list = warnings.length ? `<ul class="risks">${warnings.map(warningItem).join("")}</ul>` : "";

  return `<div class="nutrition">
<table><thead><tr><td></td><th scope="col">${portion.label}</th>${wholeHead}</tr></thead><tbody>${NUTRIENT_ROWS.map(row).join("")}</tbody></table>
<div>${energySplitHtml(split)}${list}<p class="note">Szacunek policzony ze składników. Nie obejmuje tego, co dodaje się do smaku i do podania.</p></div>
</div>`;
}

function setItem({ name, text }, link) {
  const parts = text.split(" + ").map((part, index) => {
    const plus = index ? '<span class="plus">+</span> ' : "";
    return `<span class="part">${plus}${inline(part, link)}</span>`;
  });
  return `<li><h3>${escapeHtml(name)}</h3><p>${parts.join(" ")}</p></li>`;
}

export function renderRecipe(recipe, book) {
  const { recipes, sections } = book;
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

  const body = `${masthead({ root: "../", section, book, small: true })}
<main class="recipe ${recipe.bricks ? BRICK_INFO[recipe.bricks.type].css : ""}">
<header class="recipe__head${recipe.photo ? " recipe__head--photo" : ""}">
<div>
<h1>${inline(recipe.title)}</h1>
<p class="lead">${inline(recipe.lead.replace(/\n/g, " "), link)}</p>
<dl class="facts">
<div><dt>Praca</dt><dd>${recipe.workTime}</dd></div>
<div><dt>Całość</dt><dd>${recipe.totalTime}</dd></div>
${sourceHtml(recipe.source)}
</dl>
${recipe.tested ? "" : '<p class="untested">Przepis jeszcze niewypróbowany</p>'}
</div>
${photoHtml(recipe)}
${yieldPanel(recipe)}
</header>
<div class="cook">
<section class="cook__ingredients" aria-labelledby="skladniki"><h2 id="skladniki">Składniki</h2>${recipe.ingredients.map(ingredientGroup).join("")}</section>
<section aria-labelledby="przygotowanie"><h2 id="przygotowanie">Przygotowanie</h2><ol class="steps">${recipe.steps.map((step) => `<li>${inline(step, link)}</li>`).join("")}</ol></section>
</div>
${block("wartosci", "Wartości odżywcze", nutritionHtml(recipe))}
${block("inne-sposoby","Inne sposoby", details(recipe.methods))}
${block("przechowywanie", "Przechowywanie", details(recipe.storage))}
${block("mrozenie", "Mrożenie", details(recipe.freezing))}
${block("zestawy", "Zestawy", sets.length ? `<ul class="sets">${sets.map((set) => setItem(set, link)).join("")}</ul>` : "")}
${block("uwagi", "Uwagi", recipe.notes.length ? `<ul class="notes">${recipe.notes.map((note) => `<li>${inline(note, link)}</li>`).join("")}</ul>` : "")}
</main>`;

  return { path: `przepisy/${recipe.slug}.html`, title: `${recipe.title} — ${BOOK_TITLE}`, body };
}
