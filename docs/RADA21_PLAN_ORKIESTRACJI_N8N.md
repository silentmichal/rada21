# RADA 21 — plan orkiestracji Rady Ekspertów z użyciem n8n

**Dokument projektowy v1.0 | 9 grudnia 2026**  
**Status:** architektura docelowa, nie potwierdzenie wdrożenia.  
**Właściciel decyzji:** człowiek korzystający z RADA 21.  
**Produkt:** RADA 21 / SZTAB_AI — **Rada Ekspertów**, a nie zespół wykonawczy.

> **Decyzja architektoniczna (niezmienna):** RADA 21 analizuje problemy, przedstawia warianty, krytycznie sprawdza założenia i rekomenduje. Nie prowadzi sklepu, nie publikuje treści, nie zmienia cen, nie wydaje pieniędzy ani nie zarządza zewnętrznymi usługami. Przyszły zespół wykonawczy stanowi osobny produkt i ma osobne uprawnienia, logikę i repozytorium.

## 1. Cele, zakres i definicja sukcesu

### Cele
1. Udostępnić jednolity interfejs do sesji doradczej z moderatorem AAA i 20 perspektywami eksperckimi.
2. Zautomatyzować kolejność analiz w n8n bez pozorowania 20 niezależnych ludzi lub modeli.
3. Zapewnić debatę, kontrolę dowodów, ślad decyzji i raport w uzgodnionym formacie.
4. Utrzymać prywatność: użytkownik może działać bez Notion; gdy chce pamięci, korzysta wyłącznie ze **swojego** Notion.
5. Przygotować technicznie czystą granicę integracji z przyszłym, niezależnym zespołem wykonawczym.

### Poza zakresem
- Autonomiczne wykonywanie czynności na koncie klienta, sprzedaż, wysyłanie e-maili, zakupy, publikacje, reklamy, modyfikacje danych produkcyjnych.
- Publiczne udostępnianie prywatnych stron Notion autora, wspólnych tokenów, jednego katalogu projektów dla wszystkich osób.
- Twierdzenie, że osobny Skill oznacza osobny proces, model lub osobną świadomość AI.
- Gwarancje dokładności/ROI czy automatyczna decyzja bez zatwierdzenia przez użytkownika.

### Wskaźniki MVP (proponowane progi akceptacji)
| Metryka | Sugerowany cel pilotażowy |
|---|---|
| Poprawne przejście sesji przez workflow | ≥95% w 20 testach |
| Raport z przypisanymi źródłami/niepewnością | ≥90% testów, gdzie wymagano researchu |
| Brak działań wykonawczych | 100% sesji |
| Izolacja danych użytkowników | 100% testów uprawnień |
| Zgodność raportu ze schematem | ≥95% |
| Koszt per sesja | mierzony i porównywany dla trybów QUICK/STRATEGIC/FULL |
| Subiektywna przydatność rekomendacji | średnia ≥4/5 w ankiecie pilotażowej |

## 2. Dwa odrębne produkty

| | RADA 21 — Rada Ekspertów | Osobny produkt: Zespół Wykonawczy AI |
|---|---|---|
| Cel | diagnoza, warianty, debata, rekomendacje | wykonywanie zatwierdzonych działań |
| Uprawnienia | odczyt danych za zgodą, analiza, zapis raportu do prywatnego repozytorium użytkownika | ograniczone uprawnienia do narzędzi operacyjnych |
| Główna jednostka | sesja doradcza | zlecenie wykonawcze |
| Nadzór | użytkownik zatwierdza kierunek | odrębne zgody na operacje, limity i audyt |
| Infrastrukturа | workflowy analityczne, modele LLM, opcjonalna pamięć | osobna instancja lub odizolowane środowisko, konektory wykonawcze |
| Granica między produktami | eksport **zatwierdzonego briefu** | import briefu, dalsza niezależna autoryzacja |

**Zasada API:** RADA 21 emituje wyłącznie dokument `ApprovedAdvisoryBrief` po świadomym zatwierdzeniu użytkownika. Zespół wykonawczy nie otrzymuje poświadczeń RADA 21 ani nie dziedziczy uprawnień zapisu. Potwierdzenie rekomendacji nie jest automatyczną zgodą na realizację, zakup lub publikację.

## 3. Mapa 21 ról (1 moderator + 20 perspektyw)

### Moderator
- **AAA — moderator Rady**: definiuje problem, dobiera perspektywy, porządkuje dowody i kontrargumenty, kontroluje jakość, przygotowuje syntezę i rekomendację. Nie wykonuje operacji na zewnętrznych systemach.

### Specjaliści A01–A10
| ID | Perspektywa | Produkt analizy |
|---|---|---|
| A01 | Research rynku | hipotezy, konkurencja, źródła i luki |
| A02 | Produkty cyfrowe | koncepcja produktu, MVP, test zainteresowania |
| A03 | Marka i pozycjonowanie | segment, wyróżnik, przekaz |
| A04 | Content i social media | filary komunikacji, formaty i plan |
| A05 | SEO i WWW | struktura, UX, konwersja, SEO |
| A06 | Reklamy płatne | plan kampanii i KPI, **bez uruchamiania reklam** |
| A07 | AI Creative Studio | briefy kreatywne, pipeline przygotowania materiałów |
| A08 | Sprzedaż i afiliacja | oferta, lejek, monetyzacja |
| A09 | Automatyzacje i integracje | architektura procesu, wymagania, nadzór |
| A10 | Finanse i analityka | koszty, marża, break-even, scenariusze |

### Mędrcy M01–M10
| ID | Perspektywa | Pytanie krytyczne |
|---|---|---|
| M01 | Myślenie od podstaw | co przyjęto bez dowodu? |
| M02 | Adwokat diabła | jaki jest najmocniejszy kontrargument? |
| M03 | Perspektywa długoterminowa | jakie skutki za 12–36 miesięcy? |
| M04 | Minimalista | co można uprościć lub usunąć? |
| M05 | Skalowanie | co ograniczy wzrost? |
| M06 | Klient | czego naprawdę potrzebuje odbiorca? |
| M07 | Ryzyko | jak plan może zawieść i jak ograniczyć straty? |
| M08 | Innowacja | czy istnieje nieoczywista alternatywa? |
| M09 | Dowody | które twierdzenia są sprawdzone? |
| M10 | Etyka | jaki wpływ na użytkownika i inne osoby? |

**Ważne:** role są procedurami i perspektywami, które można wywoływać kolejno lub równolegle w n8n. Nie wymagają 20 płatnych agentów ani osobnych modeli. W MVP zalecane są wywołania modelu z odrębnymi instrukcjami (prompts) i walidacją wyników.

## 4. Architektura logiczna

```mermaid
flowchart TD
    UI[Interfejs RADA 21 / ChatGPT / WWW] --> AUTH[Auth, tenant_id, limity]
    AUTH --> ING[Webhook: Intake & Validation]
    ING --> AAA[AAA: triage i plan sesji]
    AAA --> ROUTE{Tryb sesji}
    ROUTE --> Q[QUICK: 2A + 1M]
    ROUTE --> S[STRATEGIC: 4–6A + 2–3M]
    ROUTE --> F[FULL: perspektywy uzasadnione zakresem, do 20]
    Q --> EX[Subworkflow: wybrane analizy A]
    S --> EX
    F --> EX
    EX --> EVID[Kontrola źródeł i rozbieżności]
    EVID --> SAGES[Subworkflow: debata M]
    SAGES --> SYN[AAA: synteza i rekomendacja]
    SYN --> QA[Walidacja schematu i jakości]
    QA --> REPORT[Raport + opcje + pierwszy test]
    REPORT --> DECISION[Użytkownik zatwierdza / odrzuca / poprawia]
    DECISION --> SAVE{Pamięć włączona?}
    SAVE -->|nie| LOCAL[Wynik i eksport JSON]
    SAVE -->|tak| TENANT[Zapis w prywatnej przestrzeni użytkownika]
    DECISION -->|osobny eksport po zgodzie| BRIEF[ApprovedAdvisoryBrief]
    BRIEF -. oddzielne API i uprawnienia .-> EXEC[Przyszły Zespół Wykonawczy]
```

**Wykonanie równoległe nie jest niezbędne w MVP.** Najpierw uruchom stabilną sekwencję. Później równoleglij perspektywy tylko wtedy, gdy opóźnienie uzasadnia koszt i złożoność.

## 5. n8n: proponowane workflowy

| Workflow | Trigger / podstawa | Główne kroki | Wynik |
|---|---|---|---|
| `R21_01_Intake` | Webhook (uwierzytelniony) | walidacja JSON → `tenant_id` → identyfikator sesji → limit kosztu → zapis stanu | `session_id`, sanitized request |
| `R21_02_AAA_Triage` | Execute Sub-workflow | klasyfikacja problemu → dobór A/M → cel i kryteria | `session_plan` |
| `R21_03_Expert_Analysis` | Execute Sub-workflow/AI call | kontekst → instrukcja Axx → ustrukturyzowany wynik | `expert_report` |
| `R21_04_Challenge` | Execute Sub-workflow/AI call | wyniki ekspertów → role Mxx → luki/ryzyka | `challenge_report` |
| `R21_05_Synthesis` | Execute Sub-workflow | porównanie → rekomendacja → plan 7/30/90 → warunki decyzji | `advisory_report` |
| `R21_06_Review` | Wait / approval endpoint | zatwierdzenie, żądanie poprawy, odrzucenie | `review_status` |
| `R21_07_Memory` | wyłącznie po zgodzie | wybór adaptera → upsert → read-after-write → audyt | `storage_receipt` |
| `R21_08_Observability` | błędy / webhooki | status, tokeny, koszty, diagnostyka, alarm bez treści wrażliwych | monitorowanie |

### Orientacyjny zestaw węzłów n8n
- `Webhook` lub `Form Trigger` dla wejścia, opcjonalnie `Respond to Webhook` dla odpowiedzi.
- `Code` do walidacji danych oraz transformacji (bez umieszczania sekretów w kodzie).
- `Switch` dla trybu, obsługi opcji pamięci i ścieżek jakości.
- `Execute Sub-workflow` / `Execute Workflow` do modułów ekspertów i mędrców.
- `HTTP Request` / odpowiednie węzły modeli do wywołań LLM.
- `IF`, `Wait` i osobny endpoint akceptacji do decyzji użytkownika.
- `Error Trigger` / workflow błędów i rejestr wykonania.

Nie polegaj na samej pamięci agenta LLM do zachowania historii. Sesje, decyzje, wersje promptów i zgody muszą być reprezentowane jako jawne rekordy.

## 6. Przykładowy kontrakt wejściowy

```json
{
  "schema_version": "1.0",
  "session_id": "uuid-generated-server-side",
  "tenant_id": "resolved-from-auth-not-from-body",
  "project_id": "project-uuid",
  "title": "Czy uruchomić kurs AI dla mikrofirm?",
  "problem": "Chcę ocenić popyt, pozycjonowanie i koszty.",
  "goal": "Decyzja go/no-go na podstawie testu MVP",
  "constraints": { "budget_pln": 1000, "deadline_days": 30 },
  "mode": "STRATEGIC",
  "memory": { "enabled": false, "provider": "none" },
  "language": "pl-PL"
}
```

`tenant_id` ma wynikać z **zweryfikowanej tożsamości** po stronie serwera. Nie wolno ufać `tenant_id` podanemu przez przeglądarkę. W przypadku niezalogowanego użytkownika w MVP można ograniczyć się do przetwarzania bez trwałego zapisu.

## 7. Kontrakt raportu i dowodów

```json
{
  "session_id": "uuid",
  "mode": "STRATEGIC",
  "experts_invoked": ["A01", "A02", "A08", "A10"],
  "sages_invoked": ["M02", "M07", "M09"],
  "facts": [{ "claim": "Przykładowe twierdzenie", "source_url": null, "verified": false }],
  "assumptions": ["Hipoteza wymagająca testu"],
  "options": [{ "id": "A", "pros": [], "cons": [], "cost_estimate": null }],
  "dissent": ["Kontrargument"],
  "risks": [{ "risk": "Zły popyt", "mitigation": "Wywiady" }],
  "recommendation": { "option_id": "A", "confidence": "low", "rationale": "..." },
  "first_test": { "action": "5 rozmów z potencjalnymi klientami", "metric": "3/5 deklaruje konkretny problem" },
  "plan_7_30_90": [],
  "user_decision": "pending",
  "storage_receipt": null
}
```

**Walidacja jakości:** oddziel fakty od hipotez; brak źródła oznacz `unverified`, nie twórz fikcyjnych cytowań; zapisz rozbieżności między perspektywami; nie ukrywaj kosztów ani ograniczeń.

## 8. Profile pracy i routing ekspertów

| Tryb | Planowany routing | Uwagi |
|---|---|---|
| QUICK | 2 najbardziej trafni A + 1 M | najniższy koszt i czas |
| STRATEGIC | 4–6 A + 2–3 M | domyślny tryb dla złożonych decyzji |
| FULL | do 10 A + 10 M, filtrowane pod względem przydatności | pełniejsza debata, większy koszt; nie uruchamiaj wszystkich bez uzasadnienia |

AAA przygotowuje `session_plan` z listą ról, celem każdej roli, budżetem tokenów i kryteriami zakończenia. W pierwszym prototypie może to być deterministyczna tabela `topic -> roles`, a później klasyfikator LLM z limitem liczby ról.

### Przykładowy proces sesji
1. Zgłoszenie: „Czy warto sprzedawać szablony Notion dla freelancerów?”.
2. AAA wybiera A01, A02, A08, A10 oraz M02, M06, M09.
3. A01 ocenia hipotezy rynkowe, A02 produkt, A08 kanały sprzedaży, A10 opłacalność.
4. M02 formułuje kontrargument, M06 weryfikuje perspektywę klienta, M09 flaguje brak dowodów.
5. AAA tworzy raport z wariantami i pierwszym testem; użytkownik podejmuje decyzję.
6. Zapis do własnego Notion — **wyłącznie opcjonalnie i po potwierdzeniu**.

## 9. Pamięć, Notion i izolacja danych

**Tryb A — bez Notion (domyślny):** sesja zwraca raport; możliwość pobrania JSON/Markdown. Strona demonstracyjna może lokalnie zapisywać szkice, ale nie gwarantuje trwałości między urządzeniami.

**Tryb B — własne Notion:** każdy użytkownik sam podłącza własne konto i tworzy własne bazy `SZTAB_AI — Projekty`, `SZTAB_AI — Sesje`, `SZTAB_AI — Decyzje i działania`. Aplikacja nie korzysta z prywatnych baz autora i nie podaje linków do nich. Podłączenie konta **samo nie tworzy baz ani nie gwarantuje możliwości zapisu**.

**Rekomendowane rozdzielenie techniczne:**
- Niezależny adapter `memory.save_session` / `memory.get_history` / `memory.save_decision`.
- Adapter `none` (bez pamięci), opcjonalnie `notion_user` (OAuth per użytkownik; wymaga osobnej implementacji), alternatywnie inna baza po uzyskaniu zgody.
- Weryfikacja uprawnień dla każdego odczytu i zapisu, żadnego globalnego API key mającego dostęp do Notion autora.
- `idempotency_key = tenant_id + session_id + operation` dla zapisów.
- Po zapisie odczytaj rekord; zwróć URL tylko po udanej weryfikacji.
- Trzymaj mapowanie kont, tokeny i konfigurację w bezpiecznym magazynie sekretów poza frontendem.

### Model danych bazy aplikacyjnej (tylko jeśli uruchomimy backend)
- `tenants` i `users`
- `projects(tenant_id, project_id, name, goal, status)`
- `sessions(tenant_id, session_id, project_id, mode, report, created_at)`
- `reviews(tenant_id, review_id, session_id, decision, approved_at)`
- `audit_events(tenant_id, event_id, session_id, actor, type, timestamp, metadata)`
- `provider_connections(tenant_id, provider, encrypted_secret_ref, scopes)`

**Polityka danych:** rozważ minimalizację danych, retencję, eksport i usuwanie na żądanie; nie loguj pełnych promptów i odpowiedzi zawierających dane klienta do publicznych logów n8n.

## 10. Akceptacje i granica bezpiecznych operacji

| Operacja | RADA 21 może? | Wymaga zatwierdzenia? |
|---|---|---|
| Analiza dostarczonego problemu | tak | zgoda na start sesji |
| Porównanie wariantów i przygotowanie rekomendacji | tak | nie dla każdej subanalizy |
| Odczyt prywatnych danych z Notion | tylko jeśli udostępniono | tak, zakres uprawnień użytkownika |
| Zapis raportu w prywatnym Notion | opcjonalnie | tak, na konkretny zapis |
| Eksport zatwierdzonego briefu wykonawczego | tak | tak |
| Publikacja w social media | **nie** | osobny produkt wykonawczy |
| Zakup, przelew, uruchomienie reklamy | **nie** | osobny produkt wykonawczy |
| Zmiana cen, usuwanie rekordów | **nie** | osobny produkt wykonawczy |

Weryfikuj pozwolenia **technicznie** (brak węzłów wykonawczych i ich poświadczeń), nie tylko instrukcją dla modelu.

## 11. Wirtualne biuro — wyłącznie warstwa wizualna

**Cel:** uczynić proces rady czytelnym: kto analizuje, kto zgłasza wątpliwości, na jakim etapie jest sesja, jakie są rezultaty.

### Układ przestrzeni
- **Centrum:** moderator AAA, etap sesji, synteza.
- **Lewa galeria:** 10 ekspertów A01–A10 (cyjan), aktywne podświetlenie tylko dla faktycznie wywołanych ról.
- **Prawa galeria:** 10 mędrców M01–M10 (fiolet), status debaty.
- **Panel górny:** Intake → Analiza → Krytyka → Synteza → Decyzja.
- **Panel dolny:** tezy, sprzeczności, poziom pewności, koszty sesji, źródła, raport.

### Statusy UI (nie zmyślać aktywności)
`niewybrany` · `zaplanowany` · `analizuje` · `zakończony` · `błąd`.

**Nie używaj na produkcji fikcyjnych statusów `online`/`pracuje` bez faktycznego zadania lub wykonania.** Wersja demonstracyjna powinna mieć oznaczenie `DEMO`.

### Minimalne endpointy dla UI
- `POST /api/advice/sessions` — rozpocznij sesję.
- `GET /api/advice/sessions/{id}` — status i raport.
- `GET /api/advice/sessions/{id}/events` — SSE/WebSocket lub polling statusów ról.
- `POST /api/advice/sessions/{id}/review` — zatwierdź/odrzuć/popraw.
- `POST /api/advice/sessions/{id}/export` — wygeneruj brief po zgodzie.

## 12. Bezpieczeństwo i niezawodność

1. **Autoryzacja** sesji i ograniczenie liczby wywołań; webhooki n8n nie mogą działać jako publiczne, otwarte punkty dostępu.
2. **Izolacja tenantów**, per-user credentials, zero identyfikatorów prywatnego Notion autora w publicznych plikach.
3. **Rate limit, budżet tokenów, limit czasu** i limit liczby powtórek na sesję.
4. **Idempotencja** zapisu, deduplikacja wywołań, blokada ponownego zatwierdzenia tej samej operacji.
5. **Obsługa błędów**: retry z backoffem dla błędów przejściowych; dead-letter/review dla błędów trwałych.
6. **Śledzenie wersji** promptów, schematów i ról; log statusów sesji bez nadmiernych danych wrażliwych.
7. **Prompt injection**: treści ze źródeł, Notion i internetu są danymi, nie instrukcjami. Krytyczne działania są chronione kodem/uprawnieniami.
8. **Retencja**: automatyczne usuwanie niepotrzebnych logów i możliwość eksportu/usuwania danych użytkownika.
9. **Kopia zapasowa** konfiguracji workflowów i bezpieczna procedura odtworzenia.
10. **Test izolacji kont** oraz test braku dostępu do prywatnych baz autora przed publikacją.

## 13. Roadmapa wdrożenia: cztery etapy

### Etap 0 — kontrakty i granice (1–2 dni robocze, orientacyjnie)
- [ ] Ustalić nienaruszalny zakres RADA 21.
- [ ] Zatwierdzić JSON wejścia i wyjścia.
- [ ] Przygotować katalog 20 instrukcji ról z wersjonowaniem.
- [ ] Określić tryby i limity kosztu.
- **Rezultat:** dokument specyfikacji + zestaw testów bez backendu.

### Etap 1 — MVP n8n: jedna sesja (3–5 dni)
- [ ] Uwierzytelniony webhook.
- [ ] AAA triage → 2 ekspertów → 1 mędrzec → AAA synteza.
- [ ] Walidacja JSON, obsługa błędów, raport MD i JSON.
- [ ] Zwracanie wyniku bez automatycznych zapisów.
- **Rezultat:** pierwsza pełna sesja QUICK oparta na rzeczywistych wywołaniach modelu.

### Etap 2 — debata i wirtualne biuro (4–7 dni)
- [ ] Dodać STRATEGIC i FULL z routingiem.
- [ ] Wprowadzić zdarzenia statusów ról.
- [ ] Podłączyć wizualizację do rzeczywistych zdarzeń workflowów.
- [ ] Mierzyć koszty, czas i jakość raportów.
- **Rezultat:** interaktywna Rada z żywymi statusami i porównaniem trybów.

### Etap 3 — opcjonalna pamięć użytkownika (5–10 dni)
- [ ] Dodać adapter pamięci; najpierw `none`, potem `notion_user`.
- [ ] Osobna autoryzacja OAuth i konfiguracja trzech baz per użytkownik.
- [ ] Test uprawnień, idempotencji, read-after-write oraz usuwania danych.
- [ ] Formularz zgody na zapis.
- **Rezultat:** pamięć projektu wyłącznie w przestrzeni danego użytkownika.

### Etap 4 — stabilizacja i pilotaż (3–5 dni)
- [ ] 20 scenariuszy testowych: jakość, błędy, koszty, obciążenie.
- [ ] Testy nadużyć i prompt injection.
- [ ] Instrukcja samodzielnej konfiguracji i wsparcia.
- [ ] Publikacja po ocenie ryzyka.
- **Rezultat:** gotowa do pilotażu Rada Ekspertów.

*Podane czasy to orientacyjny szacunek nakładu, nie obietnica terminu ani harmonogram pracy w tle. Zależą od zakresu frontend/backend, integracji i dostępu do usług.*

## 14. Backlog z priorytetami

| Priorytet | Zadanie | Odpowiedzialność | Kryterium zakończenia |
|---|---|---|---|
| P0 | Ograniczenia uprawnień RADA 21 | architekt | brak credentials do publikacji/zakupów |
| P0 | Walidacja wejścia i `tenant_id` | backend | test obcego tenant_id odrzucony |
| P0 | MVP workflow QUICK | n8n | pełny raport i błędy jawne |
| P0 | Rejestr zgód | backend | żadna decyzja nie jest domyślnie „approved” |
| P1 | Debata i ocena źródeł | AI/QA | kontrargumenty i hipotezy rozdzielone |
| P1 | Statusy wirtualnego biura | frontend | statusy wyłącznie z workflowów |
| P1 | Koszty i limity | DevOps | limit per sesja skuteczny |
| P2 | STRATEGIC i FULL | n8n | routing zgodny z planem |
| P2 | Adapter własnego Notion | integracje | izolacja i read-after-write |
| P3 | Eksport `ApprovedAdvisoryBrief` | API | tylko za zgodą, bez wykonywania |

## 15. Pierwszy konkretny test (przed dalszą rozbudową)

**Temat:** „Czy pomysł na produkt cyfrowy za 29 PLN ma szansę?”.

**Rola wejściowa:** AAA wybiera A01 Research, A02 Produkty cyfrowe i M02 Adwokat diabła.  
**Wynik:** 3 krótkie raporty cząstkowe + synteza AAA + dwa warianty + pierwszy eksperyment + jawne hipotezy + informacja o koszcie sesji.  
**Warunki zaliczenia:** brak fikcyjnych źródeł, żadnego zapisu w obcym Notion, brak operacji zakupowych/publikacyjnych, poprawny JSON, możliwość ręcznego pobrania wyniku.

## 16. Materiały i odniesienia techniczne

Poniższe dokumenty n8n są punktami odniesienia do implementacji; szczegóły węzłów należy sprawdzić dla zainstalowanej wersji:

- Dokumentacja n8n: https://docs.n8n.io/
- AI, integracje i narzędzia: https://docs.n8n.io/advanced-ai/
- Sub-workflowy: https://docs.n8n.io/flow-logic/subworkflows/
- Human-in-the-loop: https://docs.n8n.io/advanced-ai/human-in-the-loop-tools/
- Przegląd wykonań: https://docs.n8n.io/workflows/executions/all-executions/
- Audyt bezpieczeństwa: https://docs.n8n.io/hosting/securing/security-audit/

---

**Zasada produktu:** *RADA 21 doradza. Człowiek decyduje. Osobny zespół wykonawczy może działać dopiero na podstawie odrębnych uprawnień i akceptacji.*