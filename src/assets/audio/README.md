# Nagrania audio (opcjonalne)

Ten katalog jest pusty na start — cała apka działa przez Web Speech API
(głos systemowy przeglądarki). Jakość głosu różni się między
urządzeniami, więc jeśli kiedyś nagracie/wygenerujecie prawdziwe polskie
nagrania, wystarczy wrzucić plik `.mp3` tutaj — `useSpeech` go automatycznie
wykryje i zacznie odtwarzać ZAMIAST syntezatora, bez żadnej zmiany w kodzie.

Konwencja nazw plików (nazwa pliku = klucz, rozszerzenie `.mp3`):

- `letter-<litera>-<słowo>.mp3` — np. `letter-b-balon.mp3` → wypowiedziane "b jak balon" (każda litera ma kilka przykładów, lista w `src/data/alphabet.ts`)
- `syllable-<sylaba>.mp3` — np. `syllable-ma.mp3` → wypowiedziana sylaba "ma"
- `sound-<litera>.mp3` — sama głoska, np. `sound-m.mp3` → „mmm” (nie „em”), `sound-t.mp3` → krótkie „t”. Syntezator nie umie
  powiedzieć samej spółgłoski, więc to nagranie najbardziej pomaga: pokaz na poziomie „Głoski i sylaby” mówi wtedy „m… a… ma”.
  Potrzebne litery: a b d e f g i j k l ł m n o p r s t u w y z ż
- `word-<słowo>.mp3` — np. `word-mama.mp3` → wypowiedziane słowo "mama"
- `en-word-<word>.mp3` — np. `en-word-cat.mp3` → wypowiedziane po angielsku słowo "cat" (poziom 4)

Ważne: to mają być prawdziwe, poprawnie wypowiedziane głoski/sylaby/słowa
(np. dla `syllable-ma` nagranie mówi "ma", nie literuje "em-a") — na tym
polega różnica między tym a literą wypowiedzianą przez syntezator.
