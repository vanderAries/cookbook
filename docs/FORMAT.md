# Format przepisu

Wzór: [`examples/ragu-bolonskie.md`](../examples/ragu-bolonskie.md). Format sprawdza
`npm run build`. Przy błędzie strona się nie buduje, a narzędzie wypisuje plik i przyczynę.

## Nagłówek

| Pole | Wymagane | Wartość |
|---|---|---|
| `tytul` | tak | nazwa dania, bez przymiotników reklamowych |
| `dzial` | tak | nazwa pliku z `sections/`, np. `mrozenie` |
| `wyprobowany` | tak | `tak` po ugotowaniu, wcześniej `nie` |
| `czas_pracy` | tak | czas przy blacie i kuchence: `40 min`, `1 h 10 min` |
| `czas_calkowity` | tak | od startu do gotowego dania, bez mrożenia |
| `zrodlo` | tak | adres strony, tytuł książki albo osoba |
| `kostki` | w dziale `mrozenie` | `8 x 250 ml` |
| `rodzaj_kostki` | w dziale `mrozenie` | `danie`, `sos`, `białko`, `dodatek`, `warzywa`, `bulion` |
| `porcje` | poza działem `mrozenie` | liczba |

Pod nagłówkiem jedno lub dwa zdania: czym jest danie i co je wyróżnia.

## Sekcje

Kolejność stała: `Składniki`, `Przygotowanie`, `Mrożenie`, `Zestawy`, `Uwagi`. Trzy ostatnie są
opcjonalne, ale w dziale `mrozenie` sekcja `Mrożenie` jest obowiązkowa.

### Składniki

`- ilość | nazwa | dopisek`. Dopisek jest opcjonalny. Grupy oznacza `### Nazwa`.

- Kolejność jak w przygotowaniu.
- Nazwa w mianowniku, małą literą: `2 szt. | cebula`. Ilość jest osobno, więc nazwy się nie odmienia.
- Sposób krojenia opisuje krok, nie dopisek. Dopisek mówi, co kupić: „15–20% tłuszczu”.
- Masa i objętość w `g`, `kg`, `ml`, `l`. Szklanki i miary amerykańskie przeliczyć.
- Małe ilości: `łyżka` (15 ml), `łyżeczka` (5 ml), `szczypta`.
- Pozostałe jednostki: `szt.`, `opak.`, `puszka`, `ząbek`, `pęczek`, `gałązka`, `liść`, `plaster`,
  `garść`, `cm`. Przy puszce i opakowaniu masa trafia do dopisku.
- Zakres: `1–2 łyżki`. Bez ilości: `do smaku`, `do smażenia`, `do podania`.

### Przygotowanie

Lista numerowana. Krok zaczyna się od pogrubionego hasła: `1. **Duszenie.** Dodać pomidory…`

- Bezokolicznik: „pokroić”, „dusić”. Bez „pokrój” i „kroimy”.
- Jeden krok to jeden etap, najwyżej 3–4 zdania.
- Obok czasu znak, że etap jest skończony: „12–15 minut, aż będą szkliste”.
- Temperatura w °C z trybem pieczenia.
- Ilości nie powtarzać. Gdy składnik dzieli się na części albo pojawia się tylko w kroku, ilość
  zapisać w klamrach: `{100 ml}`. Wtedy przelicza się razem ze składnikami.

### Mrożenie

`- Nazwa: tekst`. Wymagane: `Porcjowanie`, `Trwałość`, `Rozmrażanie`, `Podgrzewanie`. Opcjonalne:
`Po rozmrożeniu` — składniki dodawane dopiero przy podaniu.

Zasady wspólne dla wszystkich dań są w [`sections/mrozenie.md`](../sections/mrozenie.md). W przepisie
zostaje tylko to, co dotyczy tego dania.

### Zestawy

`- Nazwa: [[plik-przepisu]] + 100 g suchego makaronu + parmezan`. `[[…]]` tworzy odnośnik do przepisu
w książce. Zestaw zapisuje się raz, a widać go przy każdym przepisie, którego używa.

### Uwagi

Krótkie punkty: zamienniki, pułapki, wnioski po ugotowaniu.
