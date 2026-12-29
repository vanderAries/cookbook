# Plan

## Stan

- [x] Szkielet repo, format przepisu, walidator, generator strony
- [x] Strona bazowa z działem „Do mrożenia” i szablon przepisu
- [x] Potrzeby i sprzęt w [KUCHNIA.md](KUCHNIA.md)
- [x] Działy: jednogarnkowe, sałatki i bowle, wypieki słodkie i słone, przetwory, desery bez pieczenia,
      dodatki
- [x] Wyszukiwanie po nazwie i składnikach, inne sposoby przygotowania i podgrzewania
- [x] Pierwsze prawdziwe przepisy, zdjęcia dań
- [x] Szacunkowe wartości odżywcze i ostrzeżenia o tłuszczach nasyconych i cukrach dodanych
- [x] Cała książka w jednym pliku na telefon, bez hostingu
- [x] Publiczne repo i strona na GitHub Pages
- [ ] Dopracowanie wyglądu po otrzymaniu inspiracji

## Decyzje

| Decyzja | Powód |
|---|---|
| Przepisy w Markdownie o stałym formacie | da się je czytać i poprawiać ręcznie, a walidator pilnuje spójności |
| Generator w Node bez zależności | mały zakres, nic do aktualizowania |
| Strony statyczne działające z `file://` | książka otwiera się bez serwera i internetu |
| Ilość osobno od nazwy składnika | przeliczanie porcji bez odmiany nazw |
| Sześć rodzajów kostek, każdy z kolorem | rodzaj decyduje o tym, co z czym połączyć |
| Wynik przepisu w wadze, objętości albo sztukach, bez liczby osób | porcja na osobę jest trudna do oszacowania |
| Osobna strona na dział, wspólny nagłówek z zakładkami i wyszukiwarką | wszystkie działy na jednej stronie to za dużo naraz |
| Wartości odżywcze liczone ze składników, nie wpisywane | zmieniają się razem z przepisem i są liczone wszędzie tak samo |
| Na telefon jeden plik HTML zamiast folderu | Android daje przeglądarce dostęp tylko do otwartego pliku, bez zdjęć i stron obok |

## Do rozstrzygnięcia

- Oznaczenie dań: wegańskie, wegetariańskie, z rybą, z mięsem.
- Zdjęcia z cudzych stron są opublikowane bez zgody autorów, z podpisem. Stopniowo zastępować własnymi,
  a na prośbę autora usunąć.

## Źródła wartości odżywczych

- [USDA FoodData Central](https://fdc.nal.usda.gov/), zbiór SR Legacy (wartości na 100 g)
- [WHO: Healthy diet](https://www.who.int/news-room/fact-sheets/detail/healthy-diet) (limity 10% energii)

## Źródła zasad mrożenia i przetworów

- [FSIS: Freezing and Food Safety](https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/freezing-and-food-safety)
- [FSIS: Leftovers and Food Safety](https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety)
- [Ohio State University Extension, HYG-5308](https://ohioline.osu.edu/factsheet/HYG-5308)
- [Penn State Extension: Let's Preserve Sauerkraut](https://extension.psu.edu/lets-preserve-sauerkraut)
- [CDC: Home Canning and Botulism](https://www.cdc.gov/foodsafety/communication/home-canning-and-botulism.html)
- [Penn State: Critical Food Safety Issues](https://webarchive.library.unt.edu/eot2008/20090116135859/http:/foodsafety.cas.psu.edu/Safety_issues.html) (pakowanie próżniowe)
- [NCHFP: Canning Fruit-Based Baby Foods](https://nchfp.uga.edu/how/can/general-information/canning-fruit-based-baby-foods/) (przeciery owocowe bez cukru, czas pasteryzacji)
- [NCHFP: Dry Canning Raw Vegetables is an Unsafe Practice](https://nchfp.uga.edu/blog/dry-canning-raw-vegetables-is-an-unsafe-practice) (suche ciepło działa słabiej niż woda)
- [Oregon State University Extension, SP 50-766](https://extension.oregonstate.edu/es/catalog/sp-50-766-foods-do-not-freeze-well)
