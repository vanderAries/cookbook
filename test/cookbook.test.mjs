import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inline } from "../src/markdown.mjs";
import { estimateNutrition, parseNutritionTable } from "../src/nutrition.mjs";
import { checkBook, parseRecipe } from "../src/parse.mjs";
import { formatAmount, formatNutrient, parseAmount } from "../src/quantity.mjs";
import { renderSingleFile } from "../src/render.mjs";
import { searchRecipes } from "../src/search.mjs";

const example = readFileSync(new URL("./fixtures/ragu-bolonskie.md", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const errorsOf = (source) => parseRecipe(source, "test").errors.join("\n");
const plain = (text, factor) => formatAmount(parseAmount(text), factor).replace("\u00a0", " ");

test("amounts are parsed in any plural form", () => {
  assert.deepEqual(parseAmount("2–3 łyżki"), { min: 2, max: 3, unit: "łyżka" });
  assert.deepEqual(parseAmount("1,5 kg"), { min: 1500, max: 1500, unit: "g" });
  assert.equal(parseAmount("2 szklanki"), null);
  assert.equal(parseAmount("trochę"), null);
});

test("scaled amounts use Polish plurals and readable numbers", () => {
  assert.equal(plain("1 łyżka", 0.5), "½ łyżki");
  assert.equal(plain("1 łyżka", 2), "2 łyżki");
  assert.equal(plain("2 ząbki", 3), "6 ząbków");
  assert.equal(plain("3 łyżki", 0.5), "1½ łyżki");
  assert.equal(plain("1–2 łyżki", 2), "2–4 łyżki");
  assert.equal(plain("600 g", 2), "1,2 kg");
  assert.equal(plain("1,5 kg", 1), "1,5 kg");
  assert.equal(plain("1,5 kg", 0.5), "750 g");
});

test("a valid recipe has no errors", () => {
  const { recipe, errors } = parseRecipe(example, "ragu-bolonskie");
  assert.deepEqual(errors, []);
  assert.deepEqual(recipe.bricks, { count: 8, size: 250, type: "sos" });
  assert.equal(recipe.ingredients.length, 2);
  assert.equal(recipe.steps.length, 5);
});

test("source and photo are split into parts", () => {
  const withMeta = (meta) => parseRecipe(example.replace(/zrodlo: .*/, meta), "test");
  const { recipe, errors } = withMeta("zrodlo: https://example.com/ragu/ | Ragù\nzdjecie: ragu.jpg | example.com");
  assert.deepEqual(errors, []);
  assert.deepEqual(recipe.source, { url: "https://example.com/ragu/", title: "Ragù" });
  assert.deepEqual(recipe.photo, { file: "ragu.jpg", credit: "example.com" });
  assert.deepEqual(withMeta("zrodlo: Babcia").recipe.source, { url: null, title: "Babcia" });
  assert.match(withMeta("zrodlo: Babcia\nzdjecie: ragu.jpg").errors.join(), /invalid value in "zdjecie"/);
});

test("format violations are reported", () => {
  assert.match(errorsOf(example.replace("tytul:", "nazwa:")), /unknown field "nazwa"[\s\S]*missing field "tytul"/);
  assert.match(errorsOf(example.replace("200 g | cebula", "2 szklanki | cebula")), /unknown amount "2 szklanki"/);
  assert.match(errorsOf(example.replace("- Trwałość:", "- Termin:")), /needs "Trwałość"[\s\S]*unknown item/);
  assert.match(errorsOf(example.replace("## Mrożenie", "## Mrozenie")), /unknown section "Mrozenie"/);
  assert.match(errorsOf(example.replace("{100 ml}", "{trochę}")), /unknown amount in text/);
  assert.match(errorsOf(example.replace("- W piekarniku:", "- Piekarnik:")), /unknown item in "Inne sposoby"/);
  assert.match(errorsOf(example.replace(/zrodlo: .*/, "zrodlo: https://example.com/")), /invalid value in "zrodlo"/);
  assert.match(errorsOf(example.replace("kostki: 8 x 250 ml\n", "")), /needs "kostki"/);
});

test("recipes outside the freezer section use a yield", () => {
  const cabbage = readFileSync(new URL("./fixtures/kiszona-kapusta.md", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const { recipe, errors } = parseRecipe(cabbage, "kiszona-kapusta");
  assert.deepEqual(errors, []);
  assert.deepEqual(recipe.yield, { amount: { min: 2, max: 2, unit: "słoik" }, note: "po 900 ml" });
  assert.match(errorsOf(cabbage.replace("ilosc: 2 słoiki", "ilosc: sporo")), /needs "ilosc"/);
  assert.match(errorsOf(cabbage.replace("- Gdzie:", "- Miejsce:")), /"Przechowywanie" needs "Gdzie"/);
  assert.match(errorsOf(cabbage.replace("czas_pracy: 30 min", "czas_pracy: chwila")), /invalid value in "czas_pracy"/);
});

test("nutrition is estimated from the ingredient table", () => {
  const table = parseNutritionTable(
    "header\nmasło;700;1;80;50;0;0;0;0;łyżka=15;x\ncukier, miód;400;0;0;0;100;100;100;0;łyżka=12;x\nmąka;350;10;1;0;70;0;0;3;;x\n",
  );
  const recipe = (items, amount = "200 g") => ({
    slug: "test",
    yield: { amount: parseAmount(amount), note: "" },
    ingredients: [{ items: items.map(([text, name]) => ({ amount: parseAmount(text) ?? text, name })) }],
  });

  const { nutrition } = estimateNutrition(
    recipe([["2 łyżki", "masło"], ["1–3 łyżeczki", "miód"], ["100 g", "mąka"], ["do smaku", "sól"]]),
    table,
  );
  assert.deepEqual(nutrition.portion, { label: "100\u00a0g", count: 2, grams: 100, whole: true });
  assert.equal(nutrition.total.kcal, 210 + 32 + 350);
  assert.deepEqual(nutrition.split, [
    { column: "protein", percent: 7 },
    { column: "carbs", percent: 54 },
    { column: "fat", percent: 39 },
  ]);
  assert.equal(formatNutrient(592, "kcal"), "590\u00a0kcal");
  assert.equal(formatNutrient(2.04, "g"), "2\u00a0g");
  assert.equal(formatNutrient(9.96, "g"), "10\u00a0g");
  assert.deepEqual(
    nutrition.warnings.map(({ column, high, sources }) => [column, high, sources]),
    [["saturated", true, ["masło"]]],
  );

  const errorOf = (...args) => estimateNutrition(recipe(...args), table).errors.join();
  assert.match(errorOf([["1 kg", "kasza"]]), /no "kasza" in data/);
  assert.match(errorOf([["1 garść", "mąka"]]), /no weight of "garść" for "mąka"/);
  assert.match(errorOf([["1 kg", "mąka"]], "1 forma"), /use "makro: nie"/);
});

test("the single file turns links and photos into its own addresses", () => {
  const body =
    '<a href="../index.html"></a><a href="ezme.html"></a><a href="#sauce"></a><a href="https://a.pl/b.html"></a>' +
    '<div data-root="../"></div><img src="../zdjecia/ezme.jpg" alt="">';
  const html = renderSingleFile({
    pages: [{ path: "przepisy/ragu.html", title: "Ragù", body }],
    photos: { "ezme.jpg": "data:image/jpeg;base64,AA" },
    styles: "",
    script: "",
  });
  const pages = JSON.parse(html.match(/const PAGES = (.*);/)[1]);
  assert.equal(
    pages["przepisy/ragu.html"].html,
    '<a href="#index.html"></a><a href="#przepisy/ezme.html"></a><a href="#sauce"></a><a href="https://a.pl/b.html"></a>' +
      '<div data-root="#"></div><img data-photo="ezme.jpg" alt="">',
  );
});

test("links to missing recipes are reported", () => {
  const { recipe } = parseRecipe(example, "ragu-bolonskie");
  assert.deepEqual(checkBook([recipe], [{ id: "mrozenie" }]), [
    'ragu-bolonskie.md: link to a missing recipe "ryz-basmati"',
  ]);
});

test("search covers titles and ingredients, ignoring case and Polish letters", () => {
  const recipes = [
    { title: "Curry", keywords: "danie", ingredients: ["mleko kokosowe", "łuskany groch"] },
    { title: "Kokosowe kulki", keywords: "", ingredients: ["wiórki kokosowe", "miód"] },
  ];
  const find = (query) => searchRecipes(recipes, query).map(({ recipe, ingredients }) => [recipe.title, ingredients]);

  assert.deepEqual(find("LUSK curry"), [["Curry", ["łuskany groch"]]]);
  assert.deepEqual(find("kokos"), [["Kokosowe kulki", []], ["Curry", ["mleko kokosowe"]]]);
  assert.deepEqual(find("curry miód"), []);
  assert.deepEqual(find("leko"), []);
  assert.deepEqual(find("  "), []);
});

test("inline text is escaped", () => {
  assert.equal(inline("**A** <b> & 1"), "<strong>A</strong> &lt;b&gt; &amp; 1");
});
