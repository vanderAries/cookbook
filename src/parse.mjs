// Turns a recipe or section file into data and reports every format violation.
import { parseAmount } from "./quantity.mjs";

export const BRICK_TYPES = ["danie", "sos", "białko", "dodatek", "warzywa", "bulion"];

const TEXT_AMOUNTS = ["do smaku", "do smażenia", "do podania"];
const TIME = /^(?=\d)(\d+(–\d+)? (dzień|dni) ?)?(\d+(–\d+)? h ?)?(\d+(–\d+)? min)?$/;
const FIELDS = {
  tytul: { required: true },
  dzial: { required: true },
  wyprobowany: { required: true, pattern: /^(tak|nie)$/ },
  czas_pracy: { required: true, pattern: TIME },
  czas_calkowity: { required: true, pattern: TIME },
  // A link needs the original title: "https://… | Title"
  zrodlo: { required: true, pattern: /^(https?:\/\/\S+ \| .+|(?!https?:).+)$/ },
  ilosc: {},
  // Turns the nutrition estimate off
  makro: { pattern: /^nie$/ },
  kostki: { pattern: /^[1-9]\d* x [1-9]\d* ml$/ },
  zdjecie: { pattern: /^[a-z0-9-]+\.(jpg|png|webp) \| .+$/ },
  rodzaj_kostki: { pattern: new RegExp(`^(${BRICK_TYPES.join("|")})$`) },
};
const HEADINGS = [
  "Składniki",
  "Przygotowanie",
  "Inne sposoby",
  "Przechowywanie",
  "Mrożenie",
  "Zestawy",
  "Uwagi",
];

// Name of an alternative method: "W mikrofalówce", "Na parze"
const METHOD = /^(W|We|Na) \S/;

// Sections with a fixed list of items; "section" makes them mandatory in that part of the book
const DETAILS = {
  "Inne sposoby": { required: [], optional: [], methods: true },
  Przechowywanie: { section: "przetwory", required: ["Gdzie", "Trwałość"], optional: ["Po otwarciu"] },
  Mrożenie: {
    section: "mrozenie",
    required: ["Porcjowanie", "Trwałość", "Rozmrażanie", "Podgrzewanie"],
    optional: ["Po rozmrożeniu"],
    methods: true,
  },
};

export function splitFrontmatter(source) {
  const match = source.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return null;

  const meta = {};
  for (const line of match[1].split("\n")) {
    const colon = line.indexOf(":");
    if (colon > 0) meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return { meta, body: match[2] };
}

function checkMeta(meta, fail) {
  for (const key of Object.keys(meta)) {
    if (!FIELDS[key]) fail(`unknown field "${key}"`);
  }
  for (const [key, { required, pattern }] of Object.entries(FIELDS)) {
    if (!meta[key]) {
      if (required) fail(`missing field "${key}"`);
    } else if (pattern && !pattern.test(meta[key])) {
      fail(`invalid value in "${key}": "${meta[key]}"`);
    }
  }

  if (meta.dzial === "mrozenie") {
    if (!meta.kostki) fail('freezer recipe needs "kostki", e.g. "8 x 250 ml"');
    if (!meta.rodzaj_kostki) fail('freezer recipe needs "rodzaj_kostki"');
  } else if (!parseYield(meta.ilosc)) {
    fail('recipe needs "ilosc", e.g. "12 szt. | po 60 g" or "400 g"');
  }
}

// "2 słoiki | po 900 ml" -> { amount, note }
function parseYield(text = "") {
  const [amountText, note = ""] = text.split("|").map((part) => part.trim());
  const amount = parseAmount(amountText);
  return amount && { amount, note };
}

// "https://… | Title" -> { url, title }; "Grandma" -> { url: null, title }
function parseSource(text = "") {
  const [first, title] = text.split(" | ");
  return title ? { url: first, title } : { url: null, title: first };
}

// "chili.jpg | example.com" -> { file, credit }
function parsePhoto(text) {
  if (!text) return null;
  const [file, credit] = text.split("|").map((part) => part.trim());
  return { file, credit };
}

function splitSections(body, fail) {
  const [lead, ...chunks] = body.split(/^## /m);
  const sections = {};
  let lastIndex = -1;

  for (const chunk of chunks) {
    const newline = chunk.indexOf("\n");
    const heading = chunk.slice(0, newline < 0 ? undefined : newline).trim();
    const index = HEADINGS.indexOf(heading);

    if (index < 0) fail(`unknown section "${heading}"`);
    else if (index <= lastIndex) fail(`section "${heading}" is repeated or out of order`);

    lastIndex = Math.max(lastIndex, index);
    sections[heading] = newline < 0 ? "" : chunk.slice(newline + 1).trim();
  }
  return { lead: lead.trim(), sections };
}

function parseIngredients(text, fail) {
  const groups = [];

  for (const line of text.split("\n").filter((item) => item.trim())) {
    if (line.startsWith("### ")) {
      groups.push({ name: line.slice(4).trim(), items: [] });
      continue;
    }

    const cells = line.replace(/^- /, "").split("|").map((cell) => cell.trim());
    if (!line.startsWith("- ") || cells.length < 2 || cells.length > 3 || !cells[1]) {
      fail(`ingredient must look like "- amount | name | note": "${line}"`);
      continue;
    }

    const [amountText, name, note = ""] = cells;
    const amount = TEXT_AMOUNTS.includes(amountText) ? amountText : parseAmount(amountText);
    if (!amount) fail(`unknown amount "${amountText}" for "${name}"`);

    if (!groups.length) groups.push({ name: "", items: [] });
    groups.at(-1).items.push({ amount, name, note });
  }
  return groups;
}

// Continuation lines are joined to the item they follow
function parseList(text, marker, label, fail) {
  const items = [];

  for (const line of text.split("\n").filter((item) => item.trim())) {
    if (marker.test(line)) items.push(line.replace(marker, "").trim());
    else if (/^\s/.test(line) && items.length) items[items.length - 1] += ` ${line.trim()}`;
    else fail(`unexpected line in "${label}": "${line}"`);
  }
  return items;
}

function parsePairs(items, label, fail) {
  return items.flatMap((item) => {
    const colon = item.indexOf(": ");
    if (colon > 0) return [{ name: item.slice(0, colon), text: item.slice(colon + 2).trim() }];
    fail(`item in "${label}" must look like "- Name: text": "${item}"`);
    return [];
  });
}

function checkDetails(items, heading, bookSection, fail) {
  const { section, required, optional, methods } = DETAILS[heading];
  if (!items.length && section !== bookSection) return;

  const names = items.map((item) => item.name);
  for (const name of required) {
    if (!names.includes(name)) fail(`"${heading}" needs "${name}"`);
  }
  for (const name of names) {
    const known = [...required, ...optional].includes(name) || (methods && METHOD.test(name));
    if (!known) fail(`unknown item in "${heading}": "${name}"`);
  }
}

export function parseRecipe(source, slug) {
  const errors = [];
  const fail = (message) => errors.push(`${slug}.md: ${message}`);

  const file = splitFrontmatter(source);
  if (!file) return { recipe: null, errors: [`${slug}.md: missing frontmatter`] };

  const { meta, body } = file;
  checkMeta(meta, fail);

  const { lead, sections } = splitSections(body, fail);
  const list = (heading, marker = /^- /) => parseList(sections[heading] ?? "", marker, heading, fail);

  const ingredients = parseIngredients(sections["Składniki"] ?? "", fail);
  const steps = list("Przygotowanie", /^\d+\. /);
  const methods = parsePairs(list("Inne sposoby"), "Inne sposoby", fail);
  const storage = parsePairs(list("Przechowywanie"), "Przechowywanie", fail);
  const freezing = parsePairs(list("Mrożenie"), "Mrożenie", fail);
  const sets = parsePairs(list("Zestawy"), "Zestawy", fail);
  const notes = list("Uwagi");

  if (!lead) fail("missing lead paragraph");
  if (!ingredients.length) fail("no ingredients");
  if (!steps.length) fail("no steps");
  checkDetails(methods, "Inne sposoby", meta.dzial, fail);
  checkDetails(storage, "Przechowywanie", meta.dzial, fail);
  checkDetails(freezing, "Mrożenie", meta.dzial, fail);

  const [count, size] = (meta.kostki?.match(/\d+/g) ?? []).map(Number);
  const recipe = {
    slug,
    title: meta.tytul,
    section: meta.dzial,
    tested: meta.wyprobowany === "tak",
    workTime: meta.czas_pracy,
    totalTime: meta.czas_calkowity,
    source: parseSource(meta.zrodlo),
    photo: parsePhoto(meta.zdjecie),
    hasNutrition: !meta.makro,
    yield: parseYield(meta.ilosc),
    bricks: count ? { count, size, type: meta.rodzaj_kostki } : null,
    lead,
    ingredients,
    steps,
    methods,
    storage,
    freezing,
    sets,
    notes,
  };

  for (const [, amount] of recipeTexts(recipe).matchAll(/\{([^}]*)\}/g)) {
    if (!parseAmount(amount)) fail(`unknown amount in text: "{${amount}}"`);
  }
  return { recipe, errors };
}

function recipeTexts({ lead, steps, notes, methods, storage, freezing, sets }) {
  const pairs = [...methods, ...storage, ...freezing, ...sets].map((item) => item.text);
  return [lead, ...steps, ...notes, ...pairs].join("\n");
}

// Checks that need the whole book: sections and [[slug]] links
export function checkBook(recipes, sections) {
  const slugs = new Set(recipes.map((recipe) => recipe.slug));
  const sectionIds = new Set(sections.map((section) => section.id));

  return recipes.flatMap((recipe) => {
    const errors = [];
    if (!sectionIds.has(recipe.section)) {
      errors.push(`${recipe.slug}.md: unknown section "${recipe.section}"`);
    }

    for (const [, target] of recipeTexts(recipe).matchAll(/\[\[([^\]]+)\]\]/g)) {
      if (!slugs.has(target)) errors.push(`${recipe.slug}.md: link to a missing recipe "${target}"`);
    }
    return errors;
  });
}
