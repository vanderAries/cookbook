// Builds the static book: recipes/ -> dist/
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { estimateNutrition, parseNutritionTable } from "./src/nutrition.mjs";
import { checkBook, parseRecipe, splitFrontmatter } from "./src/parse.mjs";
import { renderPage, renderRecipe, renderSection, renderSingleFile, searchIndex } from "./src/render.mjs";

const root = import.meta.dirname;
const outDir = join(root, "dist");

async function readMarkdown(dir) {
  const names = (await readdir(dir)).filter((name) => name.endsWith(".md")).sort();
  return Promise.all(
    names.map(async (name) => ({ id: name.slice(0, -3), source: await readFile(join(dir, name), "utf8") })),
  );
}

async function loadSections() {
  const files = await readMarkdown(join(root, "sections"));
  return files
    .map(({ id, source }) => {
      const { meta, body } = splitFrontmatter(source);
      return {
        id,
        title: meta.tytul,
        tab: meta.zakladka ?? meta.tytul,
        order: Number(meta.kolejnosc),
        lead: meta.opis,
        guideTitle: meta.poradnik,
        guide: body.trim(),
      };
    })
    .sort((a, b) => a.order - b.order);
}

// Fonts go into the stylesheet as data URIs, so pages opened from disk always load them
async function buildStyles() {
  let css = await readFile(join(root, "src/style.css"), "utf8");
  for (const [match, file] of css.matchAll(/url\("(fonts\/[^"]+)"\)/g)) {
    const data = await readFile(join(root, "src", file), "base64");
    css = css.replace(match, `url("data:font/woff2;base64,${data}")`);
  }
  return css;
}

// A classic script, because browsers block ES modules on file://
async function buildScript(book, entry) {
  const names = ["quantity.mjs", "search.mjs", "app.js", entry];
  const sources = await Promise.all(names.map((name) => readFile(join(root, "src", name), "utf8")));
  const index = `const SEARCH_INDEX = ${JSON.stringify(searchIndex(book))};`;
  return `(() => {\n${index}\n${sources.join("\n").replace(/^export /gm, "")}\n})();\n`;
}

// File name -> data URI
async function embedPhotos(photos) {
  const entries = photos.map(async ({ photo: { file } }) => {
    const type = extname(file) === ".jpg" ? "jpeg" : extname(file).slice(1);
    return [file, `data:image/${type};base64,${await readFile(join(root, "photos", file), "base64")}`];
  });
  return Object.fromEntries(await Promise.all(entries));
}

// Sets recipe.nutrition on every valid recipe that wants it and returns the errors
async function addNutrition(parsed) {
  const table = parseNutritionTable(await readFile(join(root, "data/skladniki.csv"), "utf8"));
  return parsed
    .filter(({ recipe, errors }) => !errors.length && recipe.hasNutrition)
    .flatMap(({ recipe }) => {
      const { nutrition, errors } = estimateNutrition(recipe, table);
      recipe.nutrition = nutrition;
      return errors;
    });
}

const sections = await loadSections();
const parsed = (await readMarkdown(join(root, "recipes"))).map(({ id, source }) => parseRecipe(source, id));
const recipes = parsed
  .map(({ recipe }) => recipe)
  .filter(Boolean)
  .sort((a, b) => a.title.localeCompare(b.title, "pl"));
const photos = recipes.filter((recipe) => recipe.photo);
const errors = [
  ...parsed.flatMap((item) => item.errors),
  ...(await addNutrition(parsed)),
  ...checkBook(recipes, sections),
  ...photos
    .filter(({ photo }) => !existsSync(join(root, "photos", photo.file)))
    .map(({ slug, photo }) => `${slug}.md: missing file photos/${photo.file}`),
];

if (errors.length) {
  console.error(`${errors.join("\n")}\n\n${errors.length} error(s), nothing was built.`);
  process.exit(1);
}

const book = { recipes, sections };
await rm(outDir, { recursive: true, force: true });
await mkdir(join(outDir, "przepisy"), { recursive: true });
await mkdir(join(outDir, "zdjecia"));
const styles = await buildStyles();
const pages = [
  ...sections.map((section) => renderSection(section, book)),
  ...recipes.map((recipe) => renderRecipe(recipe, book)),
];
await writeFile(join(outDir, "style.css"), styles);
await writeFile(join(outDir, "app.js"), await buildScript(book, "start-folder.js"));
for (const page of pages) await writeFile(join(outDir, page.path), renderPage(page));
for (const { photo } of photos) {
  await copyFile(join(root, "photos", photo.file), join(outDir, "zdjecia", photo.file));
}

// Lets a phone install the published site as an app
for (const file of ["manifest.webmanifest", "icon-192.png", "icon-512.png"]) {
  await copyFile(join(root, "src/app", file), join(outDir, file));
}

const singleFile = join(outDir, "ksiazka-kucharska.html");
const script = await buildScript(book, "start-single.js");
await writeFile(singleFile, renderSingleFile({ pages, photos: await embedPhotos(photos), styles, script }));

console.log(`Built ${recipes.length} recipe(s): ${join(outDir, "index.html")}\nFor the phone: ${singleFile}`);
