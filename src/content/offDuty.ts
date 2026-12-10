/** "Life Outside of work" content: polaroid snapshots, drama channels and favourite food. */

export const offDutySectionCopy = {
  badge: "Off-Duty & Personal Favourites",
  heading: "Life Outside",
  headingAccent: "of work",
  intro:
    "When I'm not building software, you'll probably find me exploring somewhere new, watching a good drama, getting active or looking for my next favourite food spot.",
};

/** The three slides of the horizontal reel, in order. */
export const reelSlides = [
  { id: "snapshots", label: "Snapshots" },
  { id: "dramas", label: "Dramas" },
  { id: "food", label: "Favourite Food" },
] as const;

export const snapshotsCopy = {
  kicker: "01 · Exploring & Play",
  heading: "Snapshots",
  headingAccent: "off the clock",
};

export const dramasCopy = {
  kicker: "02 · Unwinding at Night",
};

export interface PolaroidItem {
  id: string;
  caption: string;
  subnote: string;
  tilt: number;
  imageSrc: string;
  cropMargin?: boolean;
  /** CSS object-position focus point for photos whose subject isn't centred (e.g. portrait shots) */
  focus?: string;
}

export const polaroids: PolaroidItem[] = [
  {
    id: "me",
    caption: "Me, off the clock",
    subnote: "Always up for a little adventure, a new activity, or a slow day at a cosy café.",
    tilt: -2.6,
    imageSrc: "/polaroids/me.jpg",
    focus: "50% 40%",
  },
  {
    id: "cities",
    caption: "Wandering new cities",
    subnote: "Love travelling somewhere new, exploring the city, checking out local food spots and discovering little hidden gems.",
    tilt: -3.5,
    imageSrc: "/polaroids/cities.jpg",
    focus: "50% 74%",
  },
  {
    id: "cafes",
    caption: "Slow café mornings",
    subnote: "A cosy café, an iced % Arabica and nowhere in particular to rush off to.",
    tilt: 2.8,
    imageSrc: "/polaroids/coffee.jpg",
    focus: "50% 78%",
  },
  {
    id: "pingpong",
    caption: "Weekend table tennis",
    subnote: "Quick rallies, friendly matches, and trying out new sports with friends.",
    tilt: -2.2,
    imageSrc: "/polaroids/pingpong.jpg",
    focus: "45% 62%",
  },
  {
    id: "runs",
    caption: "Easy evening runs",
    subnote: "Evening runs along the waterfront, catching the breeze and enjoying a little time outdoors.",
    tilt: 3.4,
    imageSrc: "/polaroids/runs.jpg",
  },
];

export interface Channel {
  num: string;
  id: "crime" | "romance" | "comedy";
  genre: string;
  /** Italic second half of the heading, after the first word of `genre` */
  headingAccent: string;
  subtitle: string;
  note: string;
  dialAngle: number;
  imageSrc: string;
  cropMargin?: boolean;
}

export const channels: Channel[] = [
  {
    num: "01",
    id: "crime",
    genre: "Crime & Mystery",
    headingAccent: "& mystery",
    subtitle: "“Wait… it was them the whole time?!”",
    note: "I love a sharp crime thriller with clever clues and twists you don't see coming.",
    dialAngle: -38,
    imageSrc: "/tv/crime.jpg",
  },
  {
    num: "02",
    id: "romance",
    genre: "Rom-Coms",
    headingAccent: "dramas",
    subtitle: "“Just one more episode before sleep…”",
    note: "Lighthearted romance dramas are my favourite comfort watch after a busy week.",
    dialAngle: 25,
    imageSrc: "/tv/romance.jpg",
  },
  {
    num: "03",
    id: "comedy",
    genre: "Anything Funny",
    headingAccent: "funny",
    subtitle: "“Just what I need after a long day 😂”",
    note: "Whether it's stand-up comedy, dry humour or silly jokes, if it makes me laugh, I'm watching.",
    dialAngle: 92,
    imageSrc: "/tv/comedy.jpg",
    cropMargin: true,
  },
];

export interface Dish {
  id: string;
  name: string;
  nativeName: string;
  favoriteSpot: string;
  description: string;
  tastingNote: string;
  imageSrc: string;
  baseLikes: number;
  igCaption: string;
}

export const dishes: Dish[] = [
  {
    id: "chicken-rice",
    name: "Hainanese Chicken Rice",
    nativeName: "海南鸡饭",
    favoriteSpot: "Tong Fong Fatt, Ghim Moh Market",
    description:
      "Poached chicken over fragrant ginger-pandan rice, served with scallion-ginger oil, sliced cucumbers, and tangy chili sauce.",
    tastingNote:
      "Still my go-to comfort meal — good rice and chili make all the difference.",
    imageSrc: "/food/chicken-rice.jpg",
    baseLikes: 128,
    igCaption: "never saying no to good chicken rice 🍗",
  },
  {
    id: "sushi",
    name: "Conveyor Belt Sushi",
    nativeName: "回転寿司",
    favoriteSpot: "Sushiro",
    description:
      "Nigiri, gunkan, and seasonal specials gliding past on the conveyor belt, with fresh plates ordered straight from the tablet.",
    tastingNote: "Always one more plate than I planned for.",
    imageSrc: "/food/sushi.jpg",
    baseLikes: 121,
    igCaption: "just one more plate… said every sushi night 🍣",
  },
  {
    id: "prawn-noodle",
    name: "Prawn Noodle Soup",
    nativeName: "虾面",
    favoriteSpot: "Zhup Zhup",
    description:
      "Yellow noodles and bee hoon in a rich, slow-simmered prawn broth, topped with big prawns, sliced pork, bean sprouts, and a spoonful of sambal.",
    tastingNote:
      "That deep, sweet prawn broth is the whole point — I always finish every last drop.",
    imageSrc: "/food/prawn-noodle.jpg",
    baseLikes: 94,
    igCaption: "slurping that prawn broth till the very last drop 🦐",
  },
  {
    id: "laksa",
    name: "Katong Laksa",
    nativeName: "加东叻沙",
    favoriteSpot: "Janggut Laksa, Queensway Shopping Centre",
    description:
      "Short rice noodles in a spicy coconut shrimp broth, topped with prawns, fishcake, cockles, and chopped laksa leaves.",
    tastingNote: "Rich, spicy, and easy to eat with just a spoon.",
    imageSrc: "/food/laksa.jpg",
    baseLikes: 112,
    igCaption: "rich coconut broth, spoon-only kind of day 🥥",
  },
  {
    id: "kaya-toast",
    name: "Kaya Toast & Coffee",
    nativeName: "咖椰烤面包",
    favoriteSpot: "Ya Kun Kaya Toast",
    description:
      "Crisp toasted bread with pandan kaya and cold salted butter, served with soft-boiled eggs and coffee.",
    tastingNote:
      "Nothing beats warm toast, cold butter, and a cup of coffee in the morning.",
    imageSrc: "/food/kaya-toast.jpg",
    baseLikes: 146,
    igCaption: "morning ritual: warm toast, cold butter & coffee ☕",
  },
];
