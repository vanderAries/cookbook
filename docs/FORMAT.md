# Format przepisu

Wzory: [`ragu-bolonskie.md`](../recipes/ragu-bolonskie.md) (mrożenie)
i [`kiszona-kapusta.md`](../recipes/kiszona-kapusta.md) (pozostałe działy). Format sprawdza
`npm run build`. Przy błędzie strona się nie buduje, a narzędzie wypisuje plik i przyczynę.

## Nagłówek

| Pole | Wymagane | Wartość |
|---|---|---|
| `tytul` | tak | nazwa dania, bez przymiotników reklamowych |
| `dzial` | tak | nazwa pliku z `sections/`, np. `mrozenie` |
| `wyprobowany` | tak | `tak` po ugotowaniu, wcześniej `nie` |
| `czas_pracy` | tak | czas przy blacie i kuchence: `40 min`, `1 h 10 min` |
| `czas_calkowity` | tak | od startu do gotowego dania, bez mrożenia; przy fermentacji `21–28 dni` |
| `zrodlo` | tak | `adres \| tytuł oryginału` albo sam tytuł książki lub osoba; na stronie pod czasami, z linkiem do oryginału |
| `zdjecie` | nie | plik z `photos/` i autor: `chili.jpg \| avocadoskillet.com`; kwadrat, ok. 1200 px; bez zdjęcia lista pokazuje rysunek garnka |
| `kostki` | w dziale `mrozenie` | `8 x 250 ml` |
| `rodzaj_kostki` | w dziale `mrozenie` | `danie`, `sos`, `białko`, `dodatek`, `warzywa`, `bulion` |
| `ilosc` | poza działem `mrozenie` | ile wychodzi: `400 g`, `12 szt. \| po 60 g`, `700 g \| keksówka 25 cm`, `2 słoiki \| po 900 ml` |
| `makro` | nie | `nie` wyłącza wartości odżywcze, gdy nie mają sensu, np. w kiszonkach |

Liczby osób się nie podaje. Przelicznik na stronie skaluje `kostki` albo `ilosc`.

## Wartości odżywcze

Strona liczy je sama ze składników i tabeli [`data/skladniki.csv`](../data/skladniki.csv). W przepisie
się ich nie wpisuje.

- **Tabela:** wartości na 100 g produktu i masa miar domowych w gramach (`łyżka=15 szt.=50`).
  Z łyżki wynika łyżeczka i mililitr. Nazwy o tych samych wartościach stoją w jednym wierszu,
  po przecinku.
- **Źródło** to numer produktu w bazie USDA albo `przybliżenie`. Szacowane są też: masy miar, cukry
  wolne i cukry, których USDA dla danego produktu nie podaje.
- **Nowy składnik** bez wiersza w tabeli albo bez masy użytej miary to błąd budowania. Produkt
  o innym składzie ma własną nazwę: `lekkie mleko kokosowe`, `jogurt typu greckiego 0%`.
- **Wynik** jest na kostkę, sztukę, 100 g albo 250 ml, zależnie od `kostki` i `ilosc`. Przy sztukach
  potrzebna jest masa: `12 szt. | po 60 g`. Inne miary, np. `1 forma`, wymagają `makro: nie`.
- **Pomijane** są składniki bez ilości, np. `do smaku`. Z zakresu brany jest środek, a składniki
  opcjonalne się wliczają.
- **Wykres** pokazuje, jaka część energii pochodzi z białka, węglowodanów (razem z błonnikiem)
  i tłuszczu.
- **Ostrzeżenie** pojawia się, gdy tłuszcze nasycone albo cukry dodane dają ponad 10% energii (limit
  WHO dla całej diety) i jest ich co najmniej 1,5 g na 100 g. „Sporo” to 10–20%, „dużo” ponad 20%.
  Cukry z owoców, warzyw i mleka się nie liczą.

## Działy

| Dział | Co tu trafia |
|---|---|
| `mrozenie` | dania i składniki obiadu porcjowane w kostki |
| `jednogarnkowe` | obiady z jednego garnka, których nie porcjuje się w kostki: gorzej się mrożą albo są lepsze na świeżo |
| `salatki` | sałatki i bowle z własnym przepisem; miska złożona z samych kostek to zestaw w `Zestawach` |
| `wypieki-slodkie` | słodkie rzeczy z piekarnika |
| `wypieki-slone` | chleby, bułki, tarty wytrawne |
| `przetwory` | kiszonki, pikle, dżemy i inne rzeczy na zapas w słoikach |
| `desery` | słodkie, bez piekarnika |
| `dodatki` | sosy na zimno, dipy, pasty, posypki; sos do odgrzania z kostki należy do `mrozenie` |

Przepis należy do jednego działu. Danie jednogarnkowe albo wypiek, który dobrze się mrozi, zostaje
w swoim dziale i dostaje sekcję `Mrożenie`, bez pól `kostki` i `rodzaj_kostki`. Jeśli danie
jednogarnkowe źle znosi mrożenie, `Uwagi` mówią dlaczego.

Nazwę działu na zakładce można skrócić polem `zakladka` w pliku działu.

## Wstęp

Pod nagłówkiem jedno lub dwa zdania: czym jest danie i co je wyróżnia.

## Sekcje

Kolejność stała: `Składniki`, `Przygotowanie`, `Inne sposoby`, `Przechowywanie`, `Mrożenie`,
`Zestawy`, `Uwagi`.
Obowiązkowe są dwie pierwsze, `Mrożenie` w dziale `mrozenie` i `Przechowywanie` w dziale `przetwory`.

### Składniki

`- ilość | nazwa | dopisek`. Dopisek jest opcjonalny. Grupy oznacza `### Nazwa`.

- Kolejność jak w przygotowaniu.
- Nazwa w mianowniku, małą literą: `2 szt. | cebula`. Ilość jest osobno, więc nazwy się nie odmienia.
- Sposób krojenia opisuje krok, nie dopisek. Dopisek mówi, co kupić: „15–20% tłuszczu”.
- Masa i objętość w `g`, `kg`, `ml`, `l`. Szklanki i miary amerykańskie przeliczyć.
- Małe ilości: `łyżka` (15 ml), `łyżeczka` (5 ml), `szczypta`.
- Pozostałe jednostki: `szt.`, `opak.`, `puszka`, `ząbek`, `pęczek`, `gałązka`, `liść`, `plaster`,
  `garść`, `cm`, a dla `ilosc` także `słoik`, `butelka`, `blacha`, `forma`. Przy puszce i opakowaniu
  masa trafia do dopisku.
- Zakres: `1–2 łyżki`. Bez ilości: `do smaku`, `do smażenia`, `do podania`.

### Przygotowanie

Lista numerowana. Krok zaczyna się od pogrubionego hasła: `1. **Duszenie.** Dodać pomidory…`

- Bezokolicznik: „pokroić”, „dusić”. Bez „pokrój” i „kroimy”.
- Jeden krok to jeden etap, najwyżej 3–4 zdania.
- Obok czasu znak, że etap jest skończony: „12–15 minut, aż będą szkliste”.
- Temperatura w °C z trybem pieczenia.
- Ilości nie powtarzać. Gdy składnik dzieli się na części albo pojawia się tylko w kroku, ilość
  zapisać w klamrach: `{100 ml}`. Wtedy przelicza się razem ze składnikami.

### Inne sposoby

Inne sposoby pieczenia, gotowania lub smażenia, tylko gdy mają sens dla tego dania:
`- W mikrofalówce: tekst`. Nazwa zaczyna się od „W” albo „Na”: „W piekarniku”, „Na parze”,
„Na patelni”, „W opiekaczu”.

- Główny, najlepszy sposób zostaje w `Przygotowaniu`. Tu trafia tylko to, co się różni: temperatura,
  czas, naczynie, znak, że danie jest gotowe.
- Jeśli sposób daje inny efekt, napisać jaki, np. „skórka będzie miękka”.

### Przechowywanie

`- Nazwa: tekst`. Wymagane: `Gdzie`, `Trwałość`. Opcjonalne: `Po otwarciu`.

### Mrożenie

`- Nazwa: tekst`. Wymagane: `Porcjowanie`, `Trwałość`, `Rozmrażanie`, `Podgrzewanie`. Opcjonalne:
`Po rozmrożeniu` — składniki dodawane dopiero przy podaniu — oraz inne sposoby podgrzewania zaraz pod
`Podgrzewanie`: `- W mikrofalówce: tekst`.

Zasady wspólne dla wszystkich dań są w [`sections/mrozenie.md`](../sections/mrozenie.md). W przepisie
zostaje tylko to, co dotyczy tego dania.

### Zestawy

`- Nazwa: [[plik-przepisu]] + 100 g suchego makaronu + parmezan`. `[[…]]` tworzy odnośnik do przepisu
w książce. Zestaw zapisuje się raz, a widać go przy każdym przepisie, którego używa.

### Uwagi

Krótkie punkty: zamienniki, pułapki, wnioski po ugotowaniu.
