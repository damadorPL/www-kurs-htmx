# www-kurs-htmx

Repozytorium towarzyszące do kursu **[htmx w praktyce - kompletny kurs od podstaw](https://radzikow.ski/kursy/htmx/)** na blogu [radzikow.ski](https://radzikow.ski/).

Zawiera pliki startowe ćwiczeń (`exercises/`), wzorcowe rozwiązania (`solutions/`), kompletny projekt CRUD (`solutions/tasks-app/tasks-app.mjs`) oraz automatyczne testy (`tests/`) przygotowane pod **htmx 4.0.2**, **Node.js 26 LTS** oraz **Express 5.3.0**.

## Linki do kursu

- **Strona główna kursu:** [https://radzikow.ski/kursy/htmx/](https://radzikow.ski/kursy/htmx/)
- **Glosariusz pojęć (39 haseł):** [https://radzikow.ski/kursy/htmx/glosariusz](https://radzikow.ski/kursy/htmx/glosariusz)

## Wymagania

- Node.js `>= 26.0.0` (wbudowany moduł testowy `node:test`)
- `npm`

## Instalacja i uruchamianie

```bash
npm install
npm test                # testy rozwiązań wzorcowych (rozdziały 19, 23, 24, 25 i 27)
npm run test:exercises  # testy Twoich rozwiązań w exercises/app.mjs
npm run start:tasks     # uruchamia menedżer zadań CRUD na http://localhost:3000
npm run upgrade-check   # sprawdza katalog solutions/ oficjalnym skanerem htmx 4
npm run check           # testy + upgrade-check
```

## Mapa plików i rozdziałów kursu

| Katalog / plik | Zawartość | Powiązane rozdziały |
| --- | --- | --- |
| `solutions/tasks-app/tasks-app.mjs` | Kompletny menedżer zadań CRUD bez zależności (`node:http`, `htmx 4.0.2`, `hx-partial`, `headerJson`) | [R25](https://radzikow.ski/kursy/htmx/kompletny-projekt-menedzer-zadan-crud-w-nodejs-26-i-htmx-4) |
| `solutions/ch23-express-patterns/app.mjs` | Middleware Express 5.3, `Vary: HX-Request`, `HX-Target` (`tag#id`), `headerJson`, polling bez `286`, SSE i obsługa błędów | [R19](https://radzikow.ski/kursy/htmx/aktualizacje-w-czasie-rzeczywistym-sse-i-rozszerzenia), [R22](https://radzikow.ski/kursy/htmx/obsluga-bledow-limitow-czasu-walidacji-i-wygaslych-sesji), [R23](https://radzikow.ski/kursy/htmx/wzorce-produkcyjne-nodejs-26-i-express-5-dla-htmx), [R24](https://radzikow.ski/kursy/htmx/podstawy-bezpieczenstwa-aplikacji-htmx) |
| `solutions/exercises/app.mjs` | Wzorcowe rozwiązania ćwiczeń 1-9 pod Express 5.3 i htmx 4.0.2 (ćw. 10 to zestaw testów `node:test`) | [R27](https://radzikow.ski/kursy/htmx/cwiczenia-praktyczne-z-htmx-i-kompletne-rozwiazania) |
| `exercises/app.mjs` | Plik startowy do samodzielnego uzupełnienia zadań (`TODO`) | [R27](https://radzikow.ski/kursy/htmx/cwiczenia-praktyczne-z-htmx-i-kompletne-rozwiazania) |
| `tests/solutions.test.mjs` | Automatyczne testy `node:test` dla rozwiązań, wzorców Express 5 i aplikacji CRUD | [R23](https://radzikow.ski/kursy/htmx/wzorce-produkcyjne-nodejs-26-i-express-5-dla-htmx), [R25](https://radzikow.ski/kursy/htmx/kompletny-projekt-menedzer-zadan-crud-w-nodejs-26-i-htmx-4), [R27](https://radzikow.ski/kursy/htmx/cwiczenia-praktyczne-z-htmx-i-kompletne-rozwiazania) |

## Spis wszystkich rozdziałów kursu

- [R01 - Czym jest htmx i dlaczego hipermedia](https://radzikow.ski/kursy/htmx/czym-jest-htmx-i-dlaczego-hipermedia)
- [R02 - Instalacja htmx i pierwszy interaktywny serwer](https://radzikow.ski/kursy/htmx/instalacja-htmx-i-pierwszy-interaktywny-serwer)
- [R03 - Wysyłanie żądań HTTP w htmx](https://radzikow.ski/kursy/htmx/wysylanie-zadan-http)
- [R04 - Wskazywanie celu i podmiana kodu HTML](https://radzikow.ski/kursy/htmx/wskazywanie-celu-i-podmiana-html)
- [R05 - Praktyczne wzorce interfejsu w htmx bez React](https://radzikow.ski/kursy/htmx/praktyczne-wzorce-interfejsu-w-htmx-bez-react)
- [R06 - Wzorce interaktywne: edycja w miejscu, sortowanie tabel i przeciąganie](https://radzikow.ski/kursy/htmx/wzorce-interaktywne-edycja-w-miejscu-sortowanie-i-przeciaganie)
- [R07 - Stopniowe ulepszanie: działanie nawet bez kodu JavaScript](https://radzikow.ski/kursy/htmx/stopniowe-ulepszanie-dzialanie-bez-javascript)
- [R08 - Opanowanie atrybutu hx-trigger](https://radzikow.ski/kursy/htmx/opanowanie-atrybutu-hx-trigger)
- [R09 - Wskaźniki ładowania, blokowanie przycisków i hx-sync](https://radzikow.ski/kursy/htmx/wskazniki-ladowania-blokowanie-przyciskow-i-hx-sync)
- [R10 - Formularze, błędy walidacji 422 i przesyłanie plików](https://radzikow.ski/kursy/htmx/formularze-bledy-walidacji-422-i-przesylanie-plikow)
- [R11 - Podmiany poza pasmem (hx-swap-oob) i aktualizacja wielu obszarów](https://radzikow.ski/kursy/htmx/podmiany-out-of-band-hx-swap-oob-i-aktualizacja-wielu-obszarow)
- [R12 - Nagłówki HTTP żądań i odpowiedzi](https://radzikow.ski/kursy/htmx/naglowki-http-zadan-i-odpowiedzi)
- [R13 - Panele wieloobszarowe z hx-swap-oob, HX-Trigger i zmianą celu](https://radzikow.ski/kursy/htmx/panele-wieloobszarowe-z-hx-swap-oob-hx-trigger-i-zmiana-celu)
- [R14 - Dziedziczenie atrybutów i modyfikator :inherited](https://radzikow.ski/kursy/htmx/dziedziczenie-atrybutow-i-modyfikator-inherited)
- [R15 - Przyspieszanie linków, historia przeglądarki i Vary: HX-Request](https://radzikow.ski/kursy/htmx/przyspieszanie-linkow-historia-przegladarki-i-vary-hx-request)
- [R16 - Nawigacja produkcyjna: pamięć historii, hx-history-elt i przyciski Wstecz oraz Dalej](https://radzikow.ski/kursy/htmx/nawigacja-produkcyjna-pamiec-historii-hx-history-elt-i-stan-wstecz-dalej)
- [R17 - Zdarzenia, hx-on i współpraca z językiem JavaScript](https://radzikow.ski/kursy/htmx/zdarzenia-hx-on-i-wspolpraca-z-javascript)
- [R18 - Płynne przejścia i View Transitions](https://radzikow.ski/kursy/htmx/plynne-przejscia-i-view-transitions)
- [R19 - Aktualizacje w czasie rzeczywistym: Server-Sent Events (SSE) i rozszerzenia](https://radzikow.ski/kursy/htmx/aktualizacje-w-czasie-rzeczywistym-sse-i-rozszerzenia)
- [R20 - Łączenie htmx z Alpine.js (stos AHA)](https://radzikow.ski/kursy/htmx/laczenie-htmx-z-alpinejs-stos-aha)
- [R21 - Używanie htmx z Express, Astro, Python (FastAPI) i Go](https://radzikow.ski/kursy/htmx/htmx-z-express-astro-python-fastapi-i-go)
- [R22 - Obsługa błędów, limitów czasu, walidacji i wygasłych sesji](https://radzikow.ski/kursy/htmx/obsluga-bledow-limitow-czasu-walidacji-i-wygaslych-sesji)
- [R23 - Wzorce produkcyjne Node.js 26 i Express 5 dla htmx](https://radzikow.ski/kursy/htmx/wzorce-produkcyjne-nodejs-26-i-express-5-dla-htmx)
- [R24 - Podstawy bezpieczeństwa aplikacji htmx](https://radzikow.ski/kursy/htmx/podstawy-bezpieczenstwa-aplikacji-htmx)
- [R25 - Kompletny projekt: menedżer zadań CRUD w Node.js 26 i htmx 4](https://radzikow.ski/kursy/htmx/kompletny-projekt-menedzer-zadan-crud-w-nodejs-26-i-htmx-4)
- [R26 - Debugowanie htmx i najczęstsze pułapki](https://radzikow.ski/kursy/htmx/debugowanie-htmx-i-najczestsze-pulapki)
- [R27 - Ćwiczenia praktyczne z htmx i kompletne rozwiązania](https://radzikow.ski/kursy/htmx/cwiczenia-praktyczne-z-htmx-i-kompletne-rozwiazania)
- [R28 - Ściągawka: atrybuty htmx](https://radzikow.ski/kursy/htmx/sciagawka-atrybuty-htmx)

## Szablon CI

Szablon workflow GitHub Actions znajdziesz w [docs/ci.yml.example](./docs/ci.yml.example). Aby aktywować automatyczne uruchamianie testów po każdym wysłaniu zmian, skopiuj go do `.github/workflows/ci.yml`.

## Pytania i uwagi

Widzisz błąd w ćwiczeniu, niejasny opis albo masz pomysł na kolejne zadanie? Pisz śmiało:

- załóż [Issue w tym repozytorium](https://github.com/damadorPL/www-kurs-htmx/issues) (albo podeślij Pull Request),
- albo odezwij się bezpośrednio przez [formularz kontaktowy na radzikow.ski](https://radzikow.ski/kontakt) lub na [LinkedIn](https://www.linkedin.com/in/krzysztofr/).

## Autor i współpraca

Cześć, jestem **Krzysztof Radzikowski** i prowadzę [radzikow.ski](https://radzikow.ski/).

Na co dzień pomagam zespołom i firmom w:
- budowaniu i rozwijaniu projektów w TypeScript / Node.js, PHP oraz WordPress / WooCommerce,
- automatyzacji codziennych procesów, integracjach API i praktycznych wdrożeniach AI (serwery MCP, RAG, narzędzia dla developerów),
- technicznym SEO i poukładaniu analityki (GA4, GSC).

Jeśli szukasz wsparcia przy projekcie, audytu albo chcesz pogadać o współpracy B2B - odezwij się przez [formularz kontaktowy na radzikow.ski](https://radzikow.ski/kontakt) lub na [LinkedIn](https://www.linkedin.com/in/krzysztofr/).
