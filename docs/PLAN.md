# Plan

## Stan

- [x] Szkielet repo, format przepisu, walidator, generator strony
- [x] Strona bazowa z działem „Do mrożenia” i szablon przepisu
- [ ] Uzupełnienie [KUCHNIA.md](KUCHNIA.md)
- [ ] Pierwsze prawdziwe przepisy
- [ ] Dopracowanie wyglądu po otrzymaniu inspiracji

## Decyzje

| Decyzja | Powód |
|---|---|
| Przepisy w Markdownie o stałym formacie | da się je czytać i poprawiać ręcznie, a walidator pilnuje spójności |
| Generator w Node bez zależności | mały zakres, nic do aktualizowania |
| Strony statyczne działające z `file://` | książka otwiera się bez serwera i internetu |
| Ilość osobno od nazwy składnika | przeliczanie porcji bez odmiany nazw |
| Sześć rodzajów kostek, każdy z kolorem | rodzaj decyduje o tym, co z czym połączyć |
| Przykłady poza `recipes/` | książka zawiera tylko prawdziwe przepisy |

## Do rozstrzygnięcia

- Sposób otwierania książki na telefonie: plik, hosting prywatny albo publiczny.
- Zdjęcia dań: czy mają być i skąd.
- Kolejne działy.

## Źródła zasad mrożenia

- [FSIS: Freezing and Food Safety](https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/freezing-and-food-safety)
- [FSIS: Leftovers and Food Safety](https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety)
- [Ohio State University Extension, HYG-5308](https://ohioline.osu.edu/factsheet/HYG-5308)
- [Oregon State University Extension, SP 50-766](https://extension.oregonstate.edu/es/catalog/sp-50-766-foods-do-not-freeze-well)
