# Literki

Interaktywna apka dla dzieci (4-7 lat) do nauki liter i podstaw czytania (metodą głoska → sylaba → wyraz) oraz pierwszych działań.

**Live:** https://max1984.github.io/literki/

## Poziomy

- **Litery** — usłysz nazwę litery ("b jak balon"), wybierz ją spośród czterech
- **Głoski i sylaby** — złóż spółgłoskę i samogłoskę w sylabę (np. m + a = ma)
- **Sylaby i wyrazy** — tapnij sylaby we właściwej kolejności, żeby złożyć cały wyraz
- **Matematyka** — liczenie do 20, dodawanie, odejmowanie, mnożenie i dzielenie na obrazkach
- **Angielski** — posłuchaj podstawowego słówka po angielsku i wybierz pasujący obrazek (słownictwo, nie czytanie)

Przewodnikiem jest sówka-maskotka; mowę zapewnia Web Speech API (`pl-PL`/`en-GB`) z miejscem na prawdziwe nagrania — zob. `src/assets/audio/README.md`.

## Development

Requires Node 22+.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest: testy warstwy danych (alfabet, słowa PL/EN, dystraktory quizu)
npm run build    # production build → dist/
```

Pushing to `main` runs tests, builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Project layout

```
src/
  data/        # litery, sylaby, wyrazy, dwuznaki, zdania, słówka, działania, lista poziomów (levels.ts) + testy
  quiz/        # useQuiz: rundy, gwiazdki, powrót pomyłek, podpowiedzi, lektor
  tracing/     # pisanie palcem: maska litery i ocena śladu
  audio/       # useSpeech: nagrania (jeśli są) albo Web Speech API; poprawki wymowy
  store/       # postęp dziecka (Zustand + localStorage)
  components/  # ekrany i sówka
  sw.js        # service worker (listę plików dopisuje vite.config.ts)
```
