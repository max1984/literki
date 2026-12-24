export type FactTopic = 'zwierzeta' | 'kosmos' | 'cialo'

export interface Fact {
  /** Stały identyfikator postępu: zmiana treści nie gubi tego, co dziecko już widziało. */
  id: string
  topic: FactTopic
  emoji: string
  /** Jedno-dwa krótkie zdania dla dziecka 4-7 lat, do czytania na głos. */
  text: string
  /** Strona, na której sprawdzono ciekawostkę — nie pokazywana dziecku. */
  source: string
}

// Każda ciekawostka sprawdzona na stronie źródłowej (nie tylko w wynikach wyszukiwania),
// stąd konkretne, zweryfikowane sformułowania, a nie popularne mity z internetu.
export const FACTS: Fact[] = [
  {
    id: 'osmiornica-trzy-serca',
    topic: 'zwierzeta',
    emoji: '🐙',
    text: 'Ośmiornica ma trzy serca. Dwa pompują krew do skrzeli, a trzecie rozprowadza ją po całym ciele.',
    source: 'https://oceanservice.noaa.gov/news/feb26/undersea-creatures-valentines-day.html',
  },
  {
    id: 'zyrafa-siedem-kosci-szyi',
    topic: 'zwierzeta',
    emoji: '🦒',
    text: 'Żyrafa ma w szyi tyle samo kości co ty, czyli siedem. U żyrafy są tylko dużo większe.',
    source: 'https://www.sciencedaily.com/releases/2010/10/101018163102.htm',
  },
  {
    id: 'flaming-rozowy-od-jedzenia',
    topic: 'zwierzeta',
    emoji: '🦩',
    text: 'Flaming jest różowy od tego, co je – głównie glony i małe morskie stworzenia z różowym barwnikiem.',
    source: 'https://seaworld.org/animals/all-about/flamingos/diet/',
  },
  {
    id: 'rekiny-starsze-od-dinozaurow',
    topic: 'zwierzeta',
    emoji: '🦈',
    text: 'Przodkowie dzisiejszych rekinów pływali w oceanach, zanim na Ziemi pojawiły się dinozaury.',
    source: 'https://www.floridamuseum.ufl.edu/discover-fish/sharks/faq/',
  },
  {
    id: 'koty-nie-czuja-slodkiego',
    topic: 'zwierzeta',
    emoji: '🐱',
    text: 'Koty mają uszkodzony gen i w ogóle nie czują smaku słodkiego, więc cukierki ich nie kuszą.',
    source: 'https://www.scientificamerican.com/article/strange-but-true-cats-cannot-taste-sweets/',
  },
  {
    id: 'niedzwiedz-polarny-czarna-skora',
    topic: 'zwierzeta',
    emoji: '🐻‍❄️',
    text: 'Niedźwiedź polarny ma pod białym futrem czarną skórę. Naukowcy sądzą, że pomaga mu to wchłaniać więcej ciepła ze słońca.',
    source: 'https://polarbearsinternational.org/news-media/articles/why-polar-bears-have-black-skin',
  },
  {
    id: 'koala-dlugi-sen',
    topic: 'zwierzeta',
    emoji: '🐨',
    text: 'Koala potrafi spać nawet dwadzieścia dwie godziny na dobę.',
    source: 'https://www.nationalgeographic.com/animals/mammals/k/koala/',
  },
  {
    id: 'pszczoly-taniec-informuja',
    topic: 'zwierzeta',
    emoji: '🐝',
    text: 'Pszczoły tańcem pokazują innym pszczołom z ula, gdzie jest jedzenie.',
    source: 'https://content.ces.ncsu.edu/honey-bee-dance-language',
  },
  {
    id: 'wenus-dzien-dluzszy-niz-rok',
    topic: 'kosmos',
    emoji: '🟠',
    text: 'Na Wenus jeden obrót wokół własnej osi trwa dłużej niż cały jej rok. Ta planeta obraca się wokół siebie bardzo powoli.',
    source: 'https://spaceplace.nasa.gov/all-about-venus/en/',
  },
  {
    id: 'olympus-mons-najwyzsza-gora',
    topic: 'kosmos',
    emoji: '🌋',
    text: 'Najwyższa góra w całym Układzie Słonecznym jest na Marsie. Nazywa się Olympus Mons i ma ponad dwadzieścia sześć kilometrów wysokości.',
    source: 'https://starchild.gsfc.nasa.gov/docs/StarChild/solar_system_level2/olympus_mons.html',
  },
  {
    id: 'slonce-milion-ziemi',
    topic: 'kosmos',
    emoji: '☀️',
    text: 'Słońce jest tak ogromne, że zmieściłby się w nim ponad milion planet takich jak Ziemia.',
    source: 'https://science.nasa.gov/sun/facts/',
  },
  {
    id: 'saturn-plywa-na-wodzie',
    topic: 'kosmos',
    emoji: '🪐',
    text: 'Saturn jest mniej gęsty od wody. Gdyby istniał dość duży zbiornik wody, Saturn pływałby na niej.',
    source: 'https://science.gsfc.nasa.gov/attic/huygensgcms/Saturn.htm',
  },
  {
    id: 'mars-niebieski-zachod-slonca',
    topic: 'kosmos',
    emoji: '🔴',
    text: 'Na Marsie niebo tuż przy zachodzącym słońcu robi się niebieskie, a reszta nieba żółto-pomarańczowa.',
    source: 'https://www.jpl.nasa.gov/news/nasas-curiosity-rover-views-serene-sundown-on-mars/',
  },
  {
    id: 'jowisz-najkrotszy-dzien',
    topic: 'kosmos',
    emoji: '🌀',
    text: 'Jowisz obraca się tak szybko, że jeden dzień trwa tam niecałe dziesięć godzin.',
    source: 'https://science.nasa.gov/jupiter/jupiter-facts/',
  },
  {
    id: 'ksiezyc-oddala-sie',
    topic: 'kosmos',
    emoji: '🌕',
    text: 'Księżyc oddala się od Ziemi odrobinę każdego roku, tak powoli, że nikt tego nie zauważa gołym okiem.',
    source: 'https://eclipse.gsfc.nasa.gov/LEcat5/secular.html',
  },
  {
    id: 'w-kosmosie-cicho',
    topic: 'kosmos',
    emoji: '🚀',
    text: 'W kosmosie nie słychać żadnych dźwięków, bo prawie nie ma tam żadnych cząsteczek, które mogłyby je przenosić.',
    source: 'https://science.gsfc.nasa.gov/attic/cosmicopia.gsfc.nasa.gov/qa_sp_en.html',
  },
  {
    id: 'nie-mozna-sie-samemu-poslaskotac',
    topic: 'cialo',
    emoji: '🤚',
    text: 'Nie da się samemu połaskotać. Twój mózg przewiduje własny dotyk, więc nic go nie zaskakuje.',
    source: 'https://www.brainfacts.org/thinking-sensing-and-behaving/touch/2021/why-cant-you-tickle-yourself-120221',
  },
  {
    id: 'serce-sto-tysiecy-uderzen',
    topic: 'cialo',
    emoji: '❤️',
    text: 'Serce dorosłego człowieka bije około stu tysięcy razy każdego dnia.',
    source: 'https://health.clevelandclinic.org/25-amazing-facts-about-your-heart',
  },
  {
    id: 'paznokcie-rosna-szybciej-u-rak',
    topic: 'cialo',
    emoji: '💅',
    text: 'Paznokcie u rąk rosną szybciej niż paznokcie u nóg.',
    source: 'https://bionumbers.hms.harvard.edu/bionumber.aspx?id=112380',
  },
  {
    id: 'jezyk-tysiace-kubkow-smakowych',
    topic: 'cialo',
    emoji: '👅',
    text: 'Masz od dwóch do dziesięciu tysięcy maleńkich kubków smakowych – najwięcej z nich na języku.',
    source: 'https://my.clevelandclinic.org/health/body/24684-taste-buds',
  },
  {
    id: 'czkawka-w-brzuchu-mamy',
    topic: 'cialo',
    emoji: '🤰',
    text: 'Dzieci miewają czkawkę jeszcze w brzuchu mamy, zanim się urodzą.',
    source: 'https://utswmed.org/medblog/fetal-hiccups-pregnancy/',
  },
  {
    id: 'niemowle-wiecej-kosci',
    topic: 'cialo',
    emoji: '👶',
    text: 'Niemowlę ma więcej kości niż dorosły. Z czasem część z nich zrasta się ze sobą.',
    source: 'https://health.clevelandclinic.org/how-many-bones-does-a-baby-have',
  },
  {
    id: 'mozg-zuzywa-duzo-energii',
    topic: 'cialo',
    emoji: '🧠',
    text: 'Mózg waży tylko niewielką część twojego ciała, ale zużywa bardzo dużo jego energii.',
    source: 'https://humanorigins.si.edu/education/fun-facts/our-big-hungry-brain',
  },
  {
    id: 'linie-papilarne-niepowtarzalne',
    topic: 'cialo',
    emoji: '🖐️',
    text: 'Linie na opuszkach twoich palców są niepowtarzalne. Nawet bliźniaki, które wyglądają tak samo, mają różne.',
    source: 'https://medlineplus.gov/genetics/understanding/traits/fingerprints',
  },
]

export const FACT_TOPICS: FactTopic[] = ['zwierzeta', 'kosmos', 'cialo']

export const factsFor = (topic: FactTopic): Fact[] => FACTS.filter((f) => f.topic === topic)
