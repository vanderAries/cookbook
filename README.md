# Książka kucharska

**Strona:** https://vanderaries.github.io/cookbook/

Na telefonie można ją zainstalować: menu przeglądarki → „Dodaj do ekranu głównego” → „Zainstaluj”.
Wymaga internetu.

Po każdym `git push` na `main` GitHub sam sprawdza przepisy, buduje stronę i ją publikuje.

**Na komputerze bez internetu:** zbudować (niżej) i dwukrotnie kliknąć `dist/index.html`.

**Na telefonie bez internetu:** skopiować jeden plik, `dist/ksiazka-kucharska.html`, i otworzyć go w przeglądarce.
Zawiera całą książkę ze zdjęciami. Folder `dist/` na Androidzie nie zadziała, bo przeglądarka nie widzi
plików leżących obok otwartego.

**Po zmianie przepisu:** `npm run build` (wymaga Node 22 lub nowszego), potem odświeżyć stronę.
Na telefon trzeba skopiować nowy plik.

Folder `dist/` powstaje automatycznie z `recipes/`, `sections/` i `photos/`, więc nie edytuje się go
ręcznie. Format przepisu opisuje [docs/FORMAT.md](docs/FORMAT.md).
