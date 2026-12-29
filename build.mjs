// Builds the static book.
//   node build.mjs          recipes/  -> dist/
//   node build.mjs --demo   examples/ -> dist-demo/
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { checkBook, parseRecipe, splitFrontmatter } from "./src/parse.mjs";
import { renderRecipe, renderSection, searchIndex, sectionFile } from "./src/render.mjs";

const root = import.meta.dirname;
const demo = process.argv.includes("--demo");
const sourceDir = join(root, demo ? "examples" : "recipes");
const outDir = join(root, demo ? "dist-demo" : "dist");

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
async function buildScript(book) {
  const names = ["quantity.mjs", "search.mjs", "app.js"];
  const sources = await Promise.all(names.map((name) => readFile(join(root, "src", name), "utf8")));
  const index = `const SEARCH_INDEX = ${JSON.stringify(searchIndex(book))};`;
  return `(() => {\n${index}\n${sources.join("\n").replace(/^export /gm, "")}\n})();\n`;
}

const sections = await loadSections();
const parsed = (await readMarkdown(sourceDir)).map(({ id, source }) => parseRecipe(source, id));
const recipes = parsed
  .map(({ recipe }) => recipe)
  .filter(Boolean)
  .sort((a, b) => a.title.localeCompare(b.title, "pl"));
const photos = recipes.filter((recipe) => recipe.photo);
const errors = [
  ...parsed.flatMap((item) => item.errors),
  ...checkBook(recipes, sections),
  ...photos
    .filter(({ photo }) => !existsSync(join(root, "photos", photo.file)))
    .map(({ slug, photo }) => `${slug}.md: missing file photos/${photo.file}`),
];

if (errors.length) {
  console.error(`${errors.join("\n")}\n\n${errors.length} error(s), nothing was built.`);
  process.exit(1);
}

const book = { recipes, sections, demo };
await rm(outDir, { recursive: true, force: true });
await mkdir(join(outDir, "przepisy"), { recursive: true });
await mkdir(join(outDir, "zdjecia"));
await writeFile(join(outDir, "style.css"), await buildStyles());
await writeFile(join(outDir, "app.js"), await buildScript(book));
for (const section of sections) {
  await writeFile(join(outDir, sectionFile(section, sections)), renderSection(section, book));
}
for (const recipe of recipes) {
  await writeFile(join(outDir, "przepisy", `${recipe.slug}.html`), renderRecipe(recipe, book));
}
for (const { photo } of photos) {
  await copyFile(join(root, "photos", photo.file), join(outDir, "zdjecia", photo.file));
}

console.log(`Built ${recipes.length} recipe(s): ${join(outDir, "index.html")}`);
