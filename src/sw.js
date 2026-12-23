// Service worker Literek: po pierwszym wejściu apka działa bez internetu.
// Build podstawia tu wersję i listę plików (vite.config.ts).
//
// Domena jest wspólna z innymi apkami (max1984.github.io), więc ruszamy tylko
// swoje cache i swój katalog. Nowa wersja czeka, aż dziecko zamknie apkę: żadnego
// przeładowania w środku zabawy.
const PREFIX = 'literki-'
const CACHE = `${PREFIX}__VERSION__`
const HOME = new URL('./', self.registration.scope).href
const FILES = ['__FILES__'].map((file) => new URL(file, self.registration.scope).href)
/** Tyle czekamy na sieć, zanim otworzymy zapisaną stronę (słabe Wi-Fi). */
const NETWORK_TIMEOUT = 3000

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll([HOME, ...FILES].map((url) => new Request(url, { cache: 'reload' }))))
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

const cached = (url) => caches.open(CACHE).then((cache) => cache.match(url, { ignoreVary: true }))

// Strona: najpierw sieć, żeby nowa wersja była od razu. Świeżej strony nie
// dopisujemy do starego cache, bo offline wskazywałaby na pliki, których tam nie ma.
// `no-cache`, bo GitHub Pages pozwala przeglądarce trzymać HTML 10 minut, a stary HTML
// po podmianie cache wskazywałby na skrypt, którego nie ma już nigdzie.
async function page(request) {
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), NETWORK_TIMEOUT)
  try {
    const response = await fetch(request, { signal: abort.signal, cache: 'no-cache' })
    if (response.ok) return response
    return (await cached(HOME)) ?? response
  } catch {
    return (await cached(HOME)) ?? Response.error()
  } finally {
    clearTimeout(timer)
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(HOME)) return
  if (request.mode === 'navigate') event.respondWith(page(request))
  else if (FILES.includes(request.url)) event.respondWith(cached(request.url).then((hit) => hit ?? fetch(request)))
})
