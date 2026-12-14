# SZTAB_AI — interaktywna aplikacja WWW

Samodzielny demonstracyjny frontend dla projektu RADA 21 (MVP 0.1.0).

## Uruchomienie
Otwórz plik `index.html` w przeglądarce. Strona jest statyczna i nie wymaga instalowania bibliotek ani serwera. Fonty Google są opcjonalne i wymagają połączenia internetowego.

## Funkcje
- 11 zakładek: Pulpit, Architektura, Rada 21, Wirtualne biuro, Zastosowania, 24 prompty, Generator zgłoszenia, Lokalny rejestr, Notion, Pomoc i szkolenie, Roadmapa;
- działające wyszukiwanie i filtry, karty 20 Skills, kopiowanie poleceń;
- kreator zgłoszenia do RADA 21;
- zapisywanie szkiców do `localStorage` w przeglądarce oraz eksport/import JSON;
- instrukcja opcjonalnego podłączenia WŁASNEGO Notion, bez linków do prywatnych baz autora;
- responsywny układ dla komputerów i telefonów.

## Ważne ograniczenia
To **prototyp interaktywny / witryna prezentacyjna**, nie pełny panel produkcyjny. Nie uruchamia RADA 21 ani modeli AI z poziomu strony. Nie posiada autoryzacji, nie zapisuje do Notion, nie jest wieloużytkownikowym SaaS. Dane lokalne nie są synchronizowane między urządzeniami. Notion nie jest wymagane do działania strony ani korzystania z promptów. Każdy użytkownik tworzy własne bazy i łączy własne konto, jeżeli tego potrzebuje. Publiczny frontend nie zawiera linków do prywatnych baz autora.

## Publikacja
Witrynę można opublikować jako statyczną stronę na Vercel, Netlify lub GitHub Pages po sprawdzeniu zawartości, dostępności i polityki udostępniania. Nie umieszczaj sekretów, tokenów Notion ani danych klientów w publicznych plikach.

## Źródło
Dokumentacja SZTAB_AI z Notion oraz opis utworzonego pluginu 0.1.0. Statusy z chwili przygotowania strony. 

## Aktualizacja 1.1 — prompty w katalogu spraw
W zakładce **Sprawy dla Sztabu** każda z 27 kart ma teraz przycisk **Zobacz prompt**. Wyświetla się osobne polecenie RADA 21 z doborem perspektyw ekspertów i mędrców, zakresem analizy, miejscami na dane użytkownika, przyciskiem kopiowania i możliwością przejścia do formularza.

## Aktualizacja 1.2 — kopiowanie promptów
Naprawiono funkcję kopiowania w całej aplikacji (biblioteka 24 promptów, 27 spraw, generator, karty ekspertów, sesje lokalne i testy Notion). Najpierw używany jest bezpieczny Clipboard API, potem awaryjne kopiowanie przez zaznaczony element. Gdy przeglądarka blokuje oba mechanizmy (np. lokalny `file://`), otwiera się okno z pełnym automatycznie zaznaczonym promptem do skopiowania za pomocą Ctrl+C / Cmd+C. Komunikat „Skopiowano” wyświetla się tylko po potwierdzonym powodzeniu metody.

## Aktualizacja 1.3 — prywatność i opcjonalne Notion
- Notion jest opcjonalne. Korzystanie z RADA 21, katalogu, generatora i kopiowania promptów nie wymaga konta Notion.
- Każdy użytkownik buduje własne, odrębne bazy: Projekty, Sesje, Decyzje i działania. Podłączenie konta nie tworzy tych baz samoistnie.
- Zakładka Notion zawiera instrukcję i gotowe prompty do utworzenia, odczytu i testu zapisu własnej przestrzeni.
- Usunięto odnośniki do prywatnych baz i prywatnego pluginu autora, także z przykładowego rekordu projektu.
- Aplikacja nie integruje się bezpośrednio z Notion i nie przekazuje żadnych zapisanych szkiców do zewnętrznego serwera.


## Aktualizacja 1.4 — uniwersalny szablon Notion
W zakładce „Notion i integracje” znajduje się kompletny, ogólny wzór trzech baz (Projekty, Sesje, Decyzje i działania) z typami pól, relacjami i przykładowymi rekordami. Można go skopiować lub pobrać jako JSON specyfikacji. To **nie jest plik importu Notion** ani połączenie do baz autora. Każdy użytkownik zakłada własną przestrzeń, a Notion pozostaje opcjonalne.


## Aktualizacja — Wirtualne biuro i plan orkiestracji n8n
- Zakładka **Wirtualne biuro** w głównej aplikacji zawiera bezpośrednio zintegrowaną, interaktywną mapę moderatora AAA, 10 ekspertów A01–A10 oraz 10 mędrców M01–M10.
- Samodzielna wersja biura: [`wirtualne-biuro.html`](./wirtualne-biuro.html).
- Kompletny plan architektoniczny: [`docs/RADA21_PLAN_ORKIESTRACJI_N8N.md`](./docs/RADA21_PLAN_ORKIESTRACJI_N8N.md).
- **RADA 21 pozostaje Radą Ekspertów**. Osobny zespół wykonawczy AI to oddzielny przyszły produkt.
- Workflowy n8n, statusy agentów i wymiana danych nie są jeszcze wdrożone; mapa biura jest demonstracją UI. Notion pozostaje opcjonalny.


## Aktualizacja 1.5 — wsparcie testerów i szkolenie startowe
- Nowa zakładka **Pomoc i szkolenie** z wyszukiwalnym FAQ odpowiadającym na 16 pytań użytkowniczki.
- Interaktywna ścieżka startowa dla nietechnicznych użytkowników, przejścia do generatora, biblioteki, lokalnych projektów i własnego Notion.
- Dwa gotowe prompty do kopiowania: analiza także bez pluginu i przeniesienie raportu rynku/workbooka do własnego Notion.
- Po zapisaniu szkicu aplikacja przenosi do «Projekty i sesje». Wyraźny opis localStorage i ograniczeń prywatności.
- Generator zawiera bezpośredni przycisk otwierania ChatGPT, ponieważ frontend nie przesyła danych do ChatGPT automatycznie.
- Karty baz Notion zostały oznaczone jako wzór, a obok dodano działające przejście do instrukcji dla początkujących.
- Nie obiecuje, że prywatny plugin działa na każdym planie; odróżnia niezależne prompty od uruchomienia Skills i od rzeczywistych zapisów Notion.


## Biuro RADA 21 3D — WebGL (grudzień 2026)
- `wirtualne-biuro.html` udostępnia pełnoekranowy symulator spaceru po czterech pomieszczeniach: Pracownia AI, Strefa kawy, Sala szkoleniowa, Centrum automatyzacji.
- `biuro3d.js` jest modułem Three.js ESModules; ładuje bibliotekę z zewnętrznego CDN (`esm.sh`), dlatego wymagany jest dostęp do Internetu. Repozytorium zachowuje statyczny hosting, **nie jest to React/TypeScript**.
- Rzeczywista geometria 3D: meble, stanowiska 20 perspektyw, avatar SZEFO AAA, mapa z teleportacją, WASD, rozglądanie, joystick dotykowy, podstawowe kolizje, interakcje i dialogi demonstracyjne.
- Główna zakładka «Wirtualne biuro» osadza scenę WebGL we własnym interaktywnym widoku; dodatkowo dostępny jest pełnoekranowy widok.
- To wersja demonstracyjna bez backendu modeli AI, bez zapisu do Notion i bez żywego statusu agentów; RADA 21 pozostaje Radą Ekspertów, a nie zespołem wykonawczym.
- Nie przeprowadzono testu wizualnego na rzeczywistych urządzeniach. W razie braku WebGL lub połączenia CDN scena nie załaduje się.
