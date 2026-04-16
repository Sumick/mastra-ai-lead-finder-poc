# PRD: Lead Prospecting Agent — Demo (dev.js Summit 2026)

## Problem

Ręczny prospecting B2B jest za wolny. Dane są rozproszone między Google Maps a stronami firm, a ocena fit do ICP wymaga wchodzenia na każdą stronę z osobna.

## Target user

Sales rep lub founder sprzedający produkty B2B do lokali usługowych. Zna swój ICP, nie ma czasu na ręczne zbieranie danych.

## Success metric

Agent dla 1 zapytania (typ biznesu + miasto) zwraca ≥5 ustrukturyzowanych leadów z adresem, telefonem i emailem w czasie <60s, a leady są zapisane lokalnie.

---

## Stack

- **Mastra** — agent + tools + orchestration
- **Google Places API v2** — discovery firm
- **Firecrawl** — scraping stron i enrichment danych kontaktowych
- **Next.js + AI SDK UI** (`useChat`) — conversational UI ze streamingiem
- **Node.js `fs`** — lokalna persystencja leadów
- **`icp.md`** — konfiguracja zachowania agenta (kto jest dobrym leadem)

---

## Scope

### Input

Naturalny język przez chat UI → agent parsuje `businessType` i `city`.

### Flow agenta

Agent pyta użytkownika na starcie: **"Potrzebujesz emaila, czy wystarczy numer telefonu?"** — i na tej podstawie decyduje czy odpala Firecrawl.

**Wariant A — telefon wystarczy (default dla barberów/salonów):**
1. **`searchPlaces`** — Google Places API v2, zwraca `name`, `address`, `phone`, `website` (max 10 wyników)
2. **`saveLeads`** — zapisuje wyniki do `leads.json`

**Wariant B — potrzebny email:**
1. **`searchPlaces`** — jak wyżej
2. **`scrapeWebsite`** — Firecrawl dla firm które mają `websiteUri`, wyciąga email i opcjonalnie imię kontaktu. Firmy bez strony → agent flaguje "brak www, tylko telefon" i nie blokuje flow.
3. **`saveLeads`** — zapisuje wyniki do `leads.json`

> **Uwaga:** Google Places API v2 nie zwraca emaili — to pole nie istnieje w ich modelu danych. Jedynym sposobem na email jest scraping strony www.

### Struktura leada

```ts
{
  name: string
  address: string
  phone: string
  website: string
  email: string
  icpFitNotes: string  // krótki komentarz agenta dlaczego lead pasuje lub nie
  scrapedAt: string    // ISO timestamp
}
```

### Streaming w UI

Agent komunikuje progress w chacie:
- "Szukam w Google Places..."
- "Scrapuję stronę X/10..."
- "Zapisano N leadów do leads.json"

---

## ICP jako konfiguracja agenta

Plik `icp.md` w katalogu projektu — agent zaciąga go jako część system promptu przy starcie. Zmiana zachowania agenta = edycja pliku, zero zmian w kodzie.

Przykładowa struktura `icp.md`:

```markdown
# Ideal Customer Profile

## Kim jest nasz klient
Barberzy i salony fryzjerskie, min. 2 pracowników, działające co najmniej rok.

## Sygnały dobrego fitu
- Mają stronę www z cennikiem
- Widać aktywny profil Google Maps (recenzje, zdjęcia)
- Email kontaktowy dostępny publicznie

## Sygnały złego fitu
- Tylko numer telefonu, brak www
- Sieciówka / franczyza (nie decydują o zakupach)
```

---

## UX & Design

### Użytkownik końcowy (design lens)

Sales rep lub founder, niekoniecznie tech-savvy. Pracuje na desktopie, prospectuje między innymi zadaniami. Chce wyniki od razu — bez interpretowania JSONa, bez dodatkowych kroków.

### Zasady UI

- **Jeden input, naturalny język** — żadnych formularzy ani dropdownów. "Znajdź barberów w Krakowie" wystarczy.
- **Progress jako osobne wiadomości** — każdy krok agenta streamowany osobno, użytkownik widzi że coś się dzieje.
- **Wyniki jako mini-karty inline** — nie surowy tekst. Każdy lead jako karta: nazwa (bold) → adres + telefon + email w jednej linii → `icpFitNotes` jako szary podpis.
- **Brak onboardingu** — target user tego nie czyta.

### UX Writing — ton i głos agenta

Zwięzły, konkretny, po polsku. Bez korporacyjnego języka.

| Zamiast | Używamy |
|---|---|
| "I found 8 results matching your criteria." | "Znalazłem 8 barberów w Warszawie." |
| "Processing your request, please wait..." | "Szukam w Google Places..." |
| "Enriching lead data via web scraping." | "Scrapuję stronę 3/8..." |
| "Your leads have been successfully saved." | "Zapisano 8 leadów do leads.json." |
| "No email address could be located." | "Brak emaila — tylko telefon." |

**Zasady UX Writing:**
- Zawsze aktywna forma czasownika ("Szukam", "Zapisuję", "Znalazłem")
- Liczby konkretne, nie ogólnikowe ("8 leadów", nie "kilka wyników")
- Błędy bez przepraszania — informacja + co dalej ("Strona niedostępna, pomijam.")
- Żadnych elips w środku zdania — tylko na końcu jeśli coś trwa

---

## Out of scope

- Eksport do CRM
- Paginacja Google Places (max 20 per request wystarczy na demo)
- Error retry logic
- Wyświetlanie leadów jako lista/tabela w UI *(nice to have — tylko jeśli starczy czasu)*

---

## Ryzyko demo

Firecrawl przy 10 stronach może zwolnić — ograniczyć do sequential scraping lub max 5 wyników na scenie. Fallback: CLI `agent.generate()` jeśli UI padnie.