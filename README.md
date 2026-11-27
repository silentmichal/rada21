# SZTAB_AI — interaktywna aplikacja WWW

Samodzielny demonstracyjny frontend dla projektu RADA 21 (MVP 0.1.0).

## Uruchomienie
Otwórz plik `index.html` w przeglądarce. Strona jest statyczna i nie wymaga instalowania bibliotek ani serwera. Fonty Google są opcjonalne i wymagają połączenia internetowego.

## Funkcje
- 9 zakładek: Pulpit, Architektura, Rada 21, Zastosowania, 24 prompty, Generator zgłoszenia, Lokalny rejestr, Notion, Roadmapa;
- działające wyszukiwanie i filtry, karty 20 Skills, kopiowanie poleceń;
- kreator zgłoszenia do RADA 21;
- zapisywanie szkiców do `localStorage` w przeglądarce oraz eksport/import JSON;
- linki do istniejącego pluginu i stron Notion;
- responsywny układ dla komputerów i telefonów.

## Ważne ograniczenia
To **prototyp interaktywny / witryna prezentacyjna**, nie pełny panel produkcyjny. Nie uruchamia RADA 21 ani modeli AI z poziomu strony. Nie posiada autoryzacji, nie zapisuje do Notion, nie jest wieloużytkownikowym SaaS. Dane lokalne nie są synchronizowane między urządzeniami. Przekazanie prywatnego linku pluginu lub Notion nie zapewnia osobom trzecim dostępu.

## Publikacja
Witrynę można opublikować jako statyczną stronę na Vercel, Netlify lub GitHub Pages po sprawdzeniu zawartości, dostępności i polityki udostępniania. Nie umieszczaj sekretów, tokenów Notion ani danych klientów w publicznych plikach.

## Źródło
Dokumentacja SZTAB_AI z Notion oraz opis utworzonego pluginu 0.1.0. Statusy z chwili przygotowania strony. 

## Aktualizacja 1.1 — prompty w katalogu spraw
W zakładce **Sprawy dla Sztabu** każda z 27 kart ma teraz przycisk **Zobacz prompt**. Wyświetla się osobne polecenie RADA 21 z doborem perspektyw ekspertów i mędrców, zakresem analizy, miejscami na dane użytkownika, przyciskiem kopiowania i możliwością przejścia do formularza.

## Aktualizacja 1.2 — kopiowanie promptów
Naprawiono funkcję kopiowania w całej aplikacji (biblioteka 24 promptów, 27 spraw, generator, karty ekspertów, sesje lokalne i testy Notion). Najpierw używany jest bezpieczny Clipboard API, potem awaryjne kopiowanie przez zaznaczony element. Gdy przeglądarka blokuje oba mechanizmy (np. lokalny `file://`), otwiera się okno z pełnym automatycznie zaznaczonym promptem do skopiowania za pomocą Ctrl+C / Cmd+C. Komunikat „Skopiowano” wyświetla się tylko po potwierdzonym powodzeniu metody.