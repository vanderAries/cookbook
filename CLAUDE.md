# Książka kucharska — instrukcje dla Claude Code

Domowa książka kucharska: przepisy w Markdownie o stałym formacie, z których powstaje
statyczna strona HTML. **Najważniejsza jest treść: poprawne przepisy w jednym, spójnym stylu.**
Główny dział to dania do mrożenia w kostkach, które można łączyć w zestawy. Pozostałe:
jednogarnkowe, sałatki i bowle, wypieki słodkie i słone, przetwory, desery bez pieczenia, dodatki.

**Stan, decyzje i otwarte pytania: [docs/PLAN.md](docs/PLAN.md).** To jedyne miejsce ze stanem.

| Plik | Co zawiera |
|---|---|
| [`docs/FORMAT.md`](docs/FORMAT.md) | format pliku przepisu i zasady stylu |
| [`docs/KUCHNIA.md`](docs/KUCHNIA.md) | potrzeby i sprzęt, do których dostosowuje się przepisy |
| `.claude/skills/przepis/` | `/przepis` — zamiana dowolnego źródła na przepis w tym formacie |

## Układ

```
recipes/     przepisy, jeden plik = jeden przepis, nazwa pliku = adres strony
photos/      zdjęcia dań, nazwane jak plik przepisu
sections/    działy: tytuł, opis, poradnik
data/        skladniki.csv — wartości odżywcze i masy miar, z których liczone jest makro
src/         parse (format i walidacja), quantity (ilości i jednostki), search (po nazwie i składnikach),
             nutrition (makro i ostrzeżenia), markdown, render, style, app, start-* (start obu wersji),
             app/ (manifest i ikona, dzięki którym stronę da się zainstalować na telefonie)
build.mjs    recipes/ → dist/; strona na dział i na przepis, pierwszy dział to index.html;
             ksiazka-kucharska.html to cała książka w jednym pliku, na telefon
.github/     po każdym pushu na main testy, budowanie i publikacja dist/ na GitHub Pages
test/        testy i przykładowe przepisy, na których działają (fixtures/)
tools/       shot.sh — zrzuty ekranu w headless Chrome → tools/out/
```

## Zasady

1. **Nowy albo zmieniany przepis → skill `/przepis`.** Także wtedy, gdy przepis jest po prostu
   wklejony do rozmowy.
2. **Nie wymyślaj treści przepisu.** Ilości, temperatury i czasy pochodzą ze źródła. Czego brakuje,
   o to zapytaj albo oznacz jako szacunek.
3. **Zero zależności.** Node i przeglądarka wystarczą. Strona działa offline, otwarta z dysku
   (`file://`), więc bez CDN i bez modułów ES w przeglądarce.
4. **Wygląd bierze się z szablonu, nie z przepisu.** W plikach przepisów nie ma HTML-a. Kolory
   i fonty to zmienne na górze `src/style.css`.
5. **Kolor klocka = rodzaj kostki** i nic innego. Wykres energii ma własne trzy kolory. Bez rzędów kart „etykieta + duża liczba”
   i kolorowych kropek przed nazwą.
6. **Nowa jednostka** → `UNITS` w `src/quantity.mjs` ze wszystkimi formami odmiany.
   **Zmiana formatu** → `src/parse.mjs`, test, `docs/FORMAT.md` i istniejące przepisy w jednym kroku.
7. **Bez funkcji „bo się może przydać”** i bez martwego kodu.

**Język.** Po polsku: przepisy (także pola i nagłówki w plikach), teksty na stronie, dokumentacja.
Po angielsku: kod, komentarze, komunikaty narzędzi, commity. Dokumentacja bezosobowo i zwięźle.
Komentarze krótkie, o tym, co kod robi.

## Zakres decyzji

- Drobna decyzja implementacyjna i operacja odwracalna: działaj, wspomnij w podsumowaniu.
- Zmiana formatu, nowy dział, nowa funkcja strony, zmiana języka wizualnego: zapytaj.
- Nie poszerzaj zadania przy okazji. Zauważone problemy zgłoś.

## Weryfikacja

```
npm run verify    # testy + zbudowanie książki; walidator wypisuje błędy formatu
```

Po zmianie wyglądu zrób zrzuty i oceń je przed pokazaniem:

```
bash tools/shot.sh dist/index.html home 1440,1900
bash tools/shot.sh dist/przepisy/ragu-bolonskie.html recipe 390,3300
```

Pliki zmieniaj przez Edit i Write, nie przez sed ani skrypty.

## Commity

Conventional Commits, po angielsku, jeden logiczny krok. Zakresy: `recipe`, `format`, `ui`, `repo`,
`docs`. Przykład: `feat(recipe): add lentil soup`.

Commity mają jednego autora: hook `commit-msg` blokuje trailer `Co-Authored-By`. Po sklonowaniu:
`git config core.hooksPath .githooks`.
