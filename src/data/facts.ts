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
    source: 'https://www.snopes.com/fact-check/giraffes-neck-bones-humans/',
  },
  {
    id: 'flaming-rozowy-od-jedzenia',
    topic: 'zwierzeta',
    emoji: '🦩',
    text: 'Flaming jest różowy, bo je dużo krewetek i glonów. Gdyby jadł co innego, zrobiłby się biały.',
    source: 'https://www.smithsonianmag.com/science-nature/for-some-species-you-really-are-what-you-eat-40747423/',
  },
  {
    id: 'rekiny-starsze-od-dinozaurow',
    topic: 'zwierzeta',
    emoji: '🦈',
    text: 'Rekiny pływały w oceanach, zanim na Ziemi pojawiły się dinozaury.',
    source: 'https://www.smithsonianmag.com/blogs/national-museum-of-natural-history/2022/07/29/diving-with-sharks-through-deep-time/',
  },
  {
    id: 'koty-nie-czuja-slodkiego',
    topic: 'zwierzeta',
    emoji: '🐱',
    text: 'Koty w ogóle nie czują smaku słodkiego. Brakuje im do tego jednego genu, więc cukierki ich nie kuszą.',
    source: 'https://www.scientificamerican.com/article/strange-but-true-cats-cannot-taste-sweets/',
  },
  {
    id: 'niedzwiedz-polarny-czarna-skora',
    topic: 'zwierzeta',
    emoji: '🐻‍❄️',
    text: 'Niedźwiedź polarny ma pod białym futrem czarną skórę. Pomaga mu to zatrzymać więcej ciepła ze słońca.',
    source: 'https://polarbearsinternational.org/news-media/articles/why-polar-bears-have-black-skin',
  },
  {
    id: 'mrowka-dzwiga-wiele-razy-wiecej',
    topic: 'zwierzeta',
    emoji: '🐜',
    text: 'Mrówka potrafi unieść coś dużo cięższego od siebie, nawet kilkadziesiąt razy więcej niż sama waży.',
    source: 'https://www.aip.org/inside-science/ants-are-even-stronger-than-you-imagine',
  },
  {
    id: 'pszczoly-taniec-informuja',
    topic: 'zwierzeta',
    emoji: '🐝',
    text: 'Pszczoły tańcem pokazują innym pszczołom z ula, gdzie jest najlepsze jedzenie.',
    source: 'https://content.ces.ncsu.edu/honey-bee-dance-language',
  },
  {
    id: 'wenus-dzien-dluzszy-niz-rok',
    topic: 'kosmos',
    emoji: '🪐',
    text: 'Na Wenus jeden dzień trwa dłużej niż cały rok. Ta planeta obraca się wokół siebie bardzo powoli.',
    source: 'https://spaceplace.nasa.gov/all-about-venus/en/',
  },
  {
    id: 'olympus-mons-najwyzsza-gora',
    topic: 'kosmos',
    emoji: '🌋',
    text: 'Najwyższa góra w całym Układzie Słonecznym jest na Marsie. Nazywa się Olympus Mons i jest trzy razy wyższa od Mount Everest.',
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
    text: 'Saturn jest tak lekki, że gdyby istniała wystarczająco duża wanna, pływałby po wodzie jak piłka.',
    source: 'https://science.gsfc.nasa.gov/attic/huygensgcms/Saturn.htm',
  },
  {
    id: 'mars-niebieski-zachod-slonca',
    topic: 'kosmos',
    emoji: '🔴',
    text: 'Na Marsie zachody słońca są niebieskie, a nie czerwone jak na Ziemi.',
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
    text: 'W kosmosie nie słychać żadnych dźwięków, bo prawie wcale nie ma tam powietrza, które mogłoby je przenosić.',
    source: 'https://cosmicopia.gsfc.nasa.gov/qa_sp_en.html',
  },
  {
    id: 'nie-mozna-sie-samemu-poslaskotac',
    topic: 'cialo',
    emoji: '🤚',
    text: 'Nie da się samemu połaskotać. Twój mózg wie wcześniej, co zrobi twoja ręka, więc nie jest to dla niego zaskoczeniem.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/10943682/',
  },
  {
    id: 'serce-sto-tysiecy-uderzen',
    topic: 'cialo',
    emoji: '❤️',
    text: 'Twoje serce bije około stu tysięcy razy każdego dnia, nawet gdy śpisz.',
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
    text: 'Na języku masz tysiące maleńkich kubków smakowych, dzięki którym czujesz, czy coś jest słodkie, słone czy kwaśne.',
    source: 'https://www.jove.com/science-education/10850/-',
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
    source: 'https://www.livescience.com/32247-do-identical-twins-have-identical-fingerprints.html',
  },
]

export const FACT_TOPICS: FactTopic[] = ['zwierzeta', 'kosmos', 'cialo']

export const factsFor = (topic: FactTopic): Fact[] => FACTS.filter((f) => f.topic === topic)
