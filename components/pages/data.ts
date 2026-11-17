// Content for the demo site: a small photography studio and six series.
// Images live in /public/images (Pexels). Each has its pixel size, so frames
// can reserve the right aspect ratio before the image loads.

export type Photo = {
  src: string;
  alt: string;
  /** Width / height. */
  ratio: number;
};

export type Project = {
  slug: string;
  title: string;
  /** One line for cards and the index. */
  summary: string;
  discipline: string;
  location: string;
  year: number;
  client: string;
  hero: Photo;
  gallery: [Photo, Photo];
  /** Opening paragraph on the project page. */
  intro: string;
  /** Second paragraph, under the gallery. */
  body: string;
  quote: string;
};

const photo = (file: string, alt: string, width: number, height: number) => ({
  src: `/images/${file}`,
  alt,
  ratio: width / height,
});

export const PHOTOS = {
  oldTown: photo(
    "pexels-dawidtkocz-38619872.jpg",
    "A narrow cobbled street between pale old houses, morning light",
    1920,
    2881,
  ),
  colourStreet: photo(
    "pexels-dawidtkocz-38620015.jpg",
    "Tall ochre and green houses along a quiet lane under a blue sky",
    1920,
    2880,
  ),
  sunStreet: photo(
    "pexels-efrem-efre-2786187-16938158.jpg",
    "A sunlit limestone street with closed shutters and a road sign",
    1920,
    1280,
  ),
  wisteria: photo(
    "pexels-lea-claisse-2160105977-36968157.jpg",
    "Wisteria in full bloom across the balconies of a Paris building",
    1920,
    2880,
  ),
  coffee: photo(
    "pexels-tanita-lupa-2162270212-39948319.jpg",
    "Two people holding coffee cups above a patterned tile floor",
    1920,
    2560,
  ),
  moon: photo(
    "pexels-tobiandchris-35729089.jpg",
    "A half moon over snow-dusted mountain peaks at dusk",
    1920,
    1080,
  ),
  snowCar: photo(
    "pexels-ozgomz-849835.jpg",
    "A blue vintage car with a loaded roof rack parked in deep snow",
    1920,
    1280,
  ),
  redCar: photo(
    "pexels-alshreef-29883936.jpg",
    "A red classic saloon car parked in front of a dark garage door",
    1920,
    1280,
  ),
  station: photo(
    "pexels-shrnbshr-40670215.jpg",
    "A metro station entrance on a busy Hong Kong street",
    1920,
    2500,
  ),
  painting: photo(
    "pexels-steve-1546542.jpg",
    "Close-up of a thick, bright abstract painting in red, blue and white",
    1920,
    1437,
  ),
} satisfies Record<string, Photo>;

export const PROJECTS: Project[] = [
  {
    slug: "cobbled-hours",
    title: "Cobbled Hours",
    summary: "Old towns in the first hour after sunrise.",
    discipline: "Editorial",
    location: "Bern, Switzerland",
    year: 2025,
    client: "Kiosk Quarterly",
    hero: PHOTOS.oldTown,
    gallery: [PHOTOS.colourStreet, PHOTOS.sunStreet],
    intro:
      "Six mornings, three towns, no people on purpose. We walked each street before the shutters opened and waited for the light to reach the ground.",
    body: "The series ran across twelve pages, printed on uncoated stock so the stone kept its chalk. Every frame was shot at the same height, the height of someone walking, so the pages read as one long walk.",
    quote: "It feels like the town is holding its breath.",
  },
  {
    slug: "wisteria-season",
    title: "Wisteria Season",
    summary: "Three weeks of bloom on one Paris façade.",
    discipline: "Art direction",
    location: "Paris, France",
    year: 2024,
    client: "Maison Daru",
    hero: PHOTOS.wisteria,
    gallery: [PHOTOS.coffee, PHOTOS.colourStreet],
    intro:
      "A fragrance launch built around one building. We photographed the same balcony every day the wisteria was open, from first bud to the morning it fell.",
    body: "The campaign used the bloom as a clock: each image is dated, and the bottle never appears. Stores carried the prints in sequence, changing one a week.",
    quote: "We sold a season, not a bottle.",
  },
  {
    slug: "northern-light",
    title: "Northern Light",
    summary: "Mountains, snow and the blue hour.",
    discipline: "Exhibition",
    location: "Tromsø, Norway",
    year: 2024,
    client: "Polar Museum",
    hero: PHOTOS.moon,
    gallery: [PHOTOS.snowCar, PHOTOS.sunStreet],
    intro:
      "An exhibition about the twenty minutes between day and night. Every photograph was taken during the blue hour, when the snow holds more light than the sky.",
    body: "Printed large and hung low, the images fill the visitor's view the way the landscape does. The room is kept cold and dim, so the prints are the brightest thing in it.",
    quote: "The quietest room in the museum.",
  },
  {
    slug: "red-line",
    title: "Red Line",
    summary: "A classic car, one colour, one garage.",
    discipline: "Campaign",
    location: "Lagos, Nigeria",
    year: 2023,
    client: "Ward & Sons Motors",
    hero: PHOTOS.redCar,
    gallery: [PHOTOS.snowCar, PHOTOS.painting],
    intro:
      "A restoration shop wanted to show its work without showing the workshop. We kept every frame inside one garage door and let the paint do the talking.",
    body: "The red was matched in print to the car's original paint code. The campaign ran on billboards across the mainland for six weeks, with the shop's name in the corner and nothing else.",
    quote: "Nothing to read. Just the red.",
  },
  {
    slug: "station-exit",
    title: "Station Exit",
    summary: "The city at the top of the stairs.",
    discipline: "Editorial",
    location: "Hong Kong",
    year: 2023,
    client: "Transit Review",
    hero: PHOTOS.station,
    gallery: [PHOTOS.sunStreet, PHOTOS.coffee],
    intro:
      "What do you see first when you climb out of the metro? We stood at forty station exits for one minute each and photographed the first thing that caught the eye.",
    body: "The essay pairs each exit with its station name and the time. Read in order, it becomes a map of the city drawn only from its doorways.",
    quote: "Every exit is a different city.",
  },
  {
    slug: "pigment-studies",
    title: "Pigment Studies",
    summary: "Paintings photographed closer than eyes can.",
    discipline: "Book",
    location: "Accra, Ghana",
    year: 2022,
    client: "Atelier Nyame",
    hero: PHOTOS.painting,
    gallery: [PHOTOS.coffee, PHOTOS.redCar],
    intro:
      "A book for a painter who works in thick layers. We photographed her canvases from a few centimetres away, until the paint became a landscape.",
    body: "There are no full views of a painting anywhere in the book. The last page lists every work and the corner each detail was taken from.",
    quote: "I didn't recognise my own work, in the best way.",
  },
];

export const getProject = (slug: string) =>
  PROJECTS.find((project) => project.slug === slug);

/** The project after this one (wraps around), for the "next case" band. */
export const getNextProject = (slug: string) => {
  const at = PROJECTS.findIndex((project) => project.slug === slug);
  return PROJECTS[(at + 1) % PROJECTS.length];
};

/** Two-digit index ("01") for a project, in list order. */
export const projectNumber = (slug: string) =>
  String(PROJECTS.findIndex((project) => project.slug === slug) + 1).padStart(
    2,
    "0",
  );

export const STUDIO = {
  name: "Continuum",
  tagline: "Photography & art direction",
  email: "hello@continuum.studio",
  phone: "+234 801 234 5678",
  address: ["14 Bourdillon Road", "Ikoyi, Lagos"],
  socials: [
    { label: "Instagram", href: "https://instagram.com" },
    { label: "Are.na", href: "https://are.na" },
    { label: "LinkedIn", href: "https://linkedin.com" },
  ],
};
