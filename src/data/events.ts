import type { HistoricalDate, TimelineEvent } from "@/types/timeline";

export const TODAY_EVENT_ID = "today";

const point = (date: HistoricalDate): Pick<TimelineEvent, "start" | "end"> => ({
  start: date,
  end: date,
});

// Public historical events live in this list.
// Copy the template in CONTRIBUTING.md, then keep the list in chronological order.
// imageUrl: optional public image address. url: optional article or video link.
export const HISTORICAL_EVENTS: TimelineEvent[] = [
  {
    id: "bronze-age-collapse",
    title: "Bronze Age Collapse",
    start: { era: "BCE", year: 1200, precision: "approximate" },
    end: { era: "BCE", year: 1150, precision: "approximate" },
    description:
      "A rapid unraveling of palace societies around the eastern Mediterranean, remembered as the end of the Bronze Age.",
    category: "Wars and Conflict",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Bronze_Age_End.svg/250px-Bronze_Age_End.svg.png",
    url: "https://en.wikipedia.org/wiki/Late_Bronze_Age_collapse",
  },
  {
    id: "olympic-games",
    title: "First recorded Olympic Games",
    ...point({ era: "BCE", year: 776, precision: "traditional" }),
    description: "The traditional date of the first Olympic Games held at Olympia.",
    category: "Culture",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/GR-olympia-palaestra.jpg/250px-GR-olympia-palaestra.jpg",
    url: "https://en.wikipedia.org/wiki/Ancient_Olympic_Games",
  },
  {
    id: "gutenberg-press",
    title: "Gutenberg's printing press",
    ...point({ era: "CE", year: 1450, precision: "approximate" }),
    description: "Johannes Gutenberg's movable-type press makes books faster and cheaper to produce in Europe.",
    category: "Technology",
    people: ["Johannes Gutenberg"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Mainz_Gutenbergdenkmal_2016_%28cropped%29.jpg/250px-Mainz_Gutenbergdenkmal_2016_%28cropped%29.jpg",
    url: "https://en.wikipedia.org/wiki/Johannes_Gutenberg",
  },
  {
    id: "copernicus",
    title: "Copernicus publishes heliocentric theory",
    ...point({ era: "CE", year: 1543, precision: "year" }),
    description: "Nicolaus Copernicus publishes De revolutionibus orbium coelestium, arguing that Earth orbits the Sun.",
    category: "Science",
    people: ["Nicolaus Copernicus"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Nikolaus_Kopernikus_MOT.jpg/250px-Nikolaus_Kopernikus_MOT.jpg",
    url: "https://en.wikipedia.org/wiki/Nicolaus_Copernicus",
  },
  {
    id: "newton-born",
    title: "Isaac Newton is born",
    ...point({ era: "CE", year: 1643, month: 1, day: 4, precision: "exact" }),
    description: "Isaac Newton is born in Woolsthorpe, England.",
    category: "People",
    people: ["Isaac Newton"],
    relatedEventIds: ["principia"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg/250px-Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg",
    url: "https://en.wikipedia.org/wiki/Isaac_Newton",
  },
  {
    id: "principia",
    title: "Newton publishes Principia Mathematica",
    ...point({ era: "CE", year: 1687, month: 7, day: 5, precision: "exact" }),
    description: "Newton publishes the Principia, setting out the laws of motion and universal gravitation.",
    category: "Science",
    people: ["Isaac Newton"],
    relatedEventIds: ["newton-born"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Newton%27s_Principia_title_page.png/250px-Newton%27s_Principia_title_page.png",
    url: "https://en.wikipedia.org/wiki/Philosophi%C3%A6_Naturalis_Principia_Mathematica",
  },
  {
    id: "declaration-independence",
    title: "American Declaration of Independence",
    ...point({ era: "CE", year: 1776, month: 7, day: 4, precision: "exact" }),
    description: "The Continental Congress adopts the Declaration of Independence.",
    category: "Politics",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/United_States_Declaration_of_Independence.jpg/250px-United_States_Declaration_of_Independence.jpg",
    url: "https://en.wikipedia.org/wiki/United_States_Declaration_of_Independence",
  },
  {
    id: "telephone-patent",
    title: "Telephone patent granted to Alexander Graham Bell",
    ...point({ era: "CE", year: 1876, month: 3, day: 7, precision: "exact" }),
    description: "Bell receives a United States patent for the telephone.",
    category: "Technology",
    people: ["Alexander Graham Bell"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Alexander_Graham_Bell_1895_NPG_77_363.jpg/250px-Alexander_Graham_Bell_1895_NPG_77_363.jpg",
    url: "https://en.wikipedia.org/wiki/Alexander_Graham_Bell",
  },
  {
    id: "wright-flight",
    title: "Wright brothers' first powered flight",
    ...point({ era: "CE", year: 1903, month: 12, day: 17, precision: "exact" }),
    description: "Orville and Wilbur Wright fly a powered airplane at Kitty Hawk.",
    category: "Technology",
    people: ["Orville Wright", "Wilbur Wright"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/First_flight2.jpg/250px-First_flight2.jpg",
    url: "https://en.wikipedia.org/wiki/Wright_Flyer",
  },
  {
    id: "world-war-i",
    title: "World War I",
    start: { era: "CE", year: 1914, month: 7, day: 28, precision: "exact" },
    end: { era: "CE", year: 1918, month: 11, day: 11, precision: "exact" },
    description: "A global war that began in 1914 and ended with the armistice of 11 November 1918.",
    category: "Wars and Conflict",
    relatedEventIds: ["world-war-ii"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Bataille_de_Verdun_1916.jpg/250px-Bataille_de_Verdun_1916.jpg",
    url: "https://en.wikipedia.org/wiki/World_War_I",
  },
  {
    id: "elvis-born",
    title: "Elvis Presley is born",
    ...point({ era: "CE", year: 1935, month: 1, day: 8, precision: "exact" }),
    description: "Elvis Presley is born in Tupelo, Mississippi.",
    category: "Entertainment",
    people: ["Elvis Presley"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Elvis_Presley_promoting_Jailhouse_Rock.jpg/250px-Elvis_Presley_promoting_Jailhouse_Rock.jpg",
    url: "https://en.wikipedia.org/wiki/Elvis_Presley",
  },
  {
    id: "world-war-ii",
    title: "World War II",
    start: { era: "CE", year: 1939, month: 9, day: 1, precision: "exact" },
    end: { era: "CE", year: 1945, month: 9, day: 2, precision: "exact" },
    description: "A global war that began with the invasion of Poland and ended in 1945.",
    category: "Wars and Conflict",
    relatedEventIds: ["world-war-i", "atomic-bombings"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Bundesarchiv_Bild_101I-646-5188-17%2C_Flugzeuge_Junkers_Ju_87.jpg/250px-Bundesarchiv_Bild_101I-646-5188-17%2C_Flugzeuge_Junkers_Ju_87.jpg",
    url: "https://en.wikipedia.org/wiki/World_War_II",
  },
  {
    id: "atomic-bombings",
    title: "Atomic bombings of Hiroshima and Nagasaki",
    start: { era: "CE", year: 1945, month: 8, day: 6, precision: "exact" },
    end: { era: "CE", year: 1945, month: 8, day: 9, precision: "exact" },
    description: "The United States drops atomic bombs on Hiroshima and Nagasaki.",
    category: "Wars and Conflict",
    relatedEventIds: ["world-war-ii"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Atomic_bombing_of_Japan.jpg/250px-Atomic_bombing_of_Japan.jpg",
    url: "https://en.wikipedia.org/wiki/Atomic_bombings_of_Hiroshima_and_Nagasaki",
  },
  {
    id: "sputnik",
    title: "Sputnik 1 launched",
    ...point({ era: "CE", year: 1957, month: 10, day: 4, precision: "exact" }),
    description: "The Soviet Union launches Sputnik 1, the first artificial Earth satellite.",
    category: "Science",
    relatedEventIds: ["moon-landing"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/%D0%9F%D0%B5%D1%80%D0%B2%D1%8B%D0%B9_%D0%B2_%D0%BC%D0%B8%D1%80%D0%B5_%D0%B8%D1%81%D0%BA%D1%83%D1%81%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D1%8B%D0%B9_%D1%81%D0%BF%D1%83%D1%82%D0%BD%D0%B8%D0%BA_%D0%97%D0%B5%D0%BC%D0%BB%D0%B8.jpg/250px-%D0%9F%D0%B5%D1%80%D0%B2%D1%8B%D0%B9_%D0%B2_%D0%BC%D0%B8%D1%80%D0%B5_%D0%B8%D1%81%D0%BA%D1%83%D1%81%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D1%8B%D0%B9_%D1%81%D0%BF%D1%83%D1%82%D0%BD%D0%B8%D0%BA_%D0%97%D0%B5%D0%BC%D0%BB%D0%B8.jpg",
    url: "https://en.wikipedia.org/wiki/Sputnik_1",
  },
  {
    id: "michael-jackson-born",
    title: "Michael Jackson is born",
    ...point({ era: "CE", year: 1958, month: 8, day: 29, precision: "exact" }),
    description: "Michael Jackson is born in Gary, Indiana.",
    category: "Entertainment",
    people: ["Michael Jackson"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Michael_Jackson_1983_%283x4_cropped%29_%28contrast%29.jpg/250px-Michael_Jackson_1983_%283x4_cropped%29_%28contrast%29.jpg",
    url: "https://en.wikipedia.org/wiki/Michael_Jackson",
  },
  {
    id: "beatles-ed-sullivan",
    title: "The Beatles appear on The Ed Sullivan Show",
    ...point({ era: "CE", year: 1964, month: 2, day: 9, precision: "exact" }),
    description: "The Beatles make their first live appearance on The Ed Sullivan Show.",
    category: "Pop Culture",
    people: ["John Lennon", "Paul McCartney", "George Harrison", "Ringo Starr"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/The_Beatles_1963_Dezo_Hoffman_Capitol_Records_press_photo_2.jpg/250px-The_Beatles_1963_Dezo_Hoffman_Capitol_Records_press_photo_2.jpg",
    url: "https://en.wikipedia.org/wiki/The_Beatles",
  },
  {
    id: "moon-landing",
    title: "First humans land on the Moon",
    ...point({ era: "CE", year: 1969, month: 7, day: 20, precision: "exact" }),
    description:
      "Apollo 11 lands in the Sea of Tranquility. Neil Armstrong and Buzz Aldrin become the first people to walk on the Moon.",
    category: "Science",
    people: ["Neil Armstrong", "Buzz Aldrin", "Michael Collins"],
    relatedEventIds: ["sputnik"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/A_Man_on_the_Moon%2C_AS11-40-5903_%28cropped%29.jpg/250px-A_Man_on_the_Moon%2C_AS11-40-5903_%28cropped%29.jpg",
    url: "https://en.wikipedia.org/wiki/Apollo_11",
  },
  {
    id: "taylor-swift-born",
    title: "Taylor Swift is born",
    ...point({ era: "CE", year: 1989, month: 12, day: 13, precision: "exact" }),
    description: "Taylor Swift is born in West Reading, Pennsylvania.",
    category: "Pop Culture",
    people: ["Taylor Swift"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_%283%29.png/250px-Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_%283%29.png",
    url: "https://en.wikipedia.org/wiki/Taylor_Swift",
  },
  {
    id: "world-wide-web",
    title: "World Wide Web becomes publicly accessible",
    ...point({ era: "CE", year: 1991, month: 8, day: 6, precision: "exact" }),
    description: "The first website is published, making the World Wide Web publicly accessible.",
    category: "Technology",
    people: ["Tim Berners-Lee"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/First_Web_Server.jpg/250px-First_Web_Server.jpg",
    url: "https://en.wikipedia.org/wiki/World_Wide_Web",
  },
  {
    id: "iphone",
    title: "First iPhone introduced",
    ...point({ era: "CE", year: 2007, month: 1, day: 9, precision: "exact" }),
    description: "Apple introduces the first iPhone.",
    category: "Technology",
    people: ["Steve Jobs"],
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Steve_Jobs_presents_iPhone.jpg/250px-Steve_Jobs_presents_iPhone.jpg",
    url: "https://en.wikipedia.org/wiki/IPhone_(1st_generation)",
  },
  {
    id: "chatgpt",
    title: "ChatGPT launches",
    ...point({ era: "CE", year: 2022, month: 11, day: 30, precision: "exact" }),
    description: "OpenAI releases ChatGPT to the public.",
    category: "Technology",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/OpenAI_logo_2025_%28symbol%29.svg/250px-OpenAI_logo_2025_%28symbol%29.svg.png",
    url: "https://en.wikipedia.org/wiki/ChatGPT",
  },
];
