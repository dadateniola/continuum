// Atelier case studies. Order = the order on the Work page.
// `tone` is the hero colour until real images exist.

export type Project = {
  slug: string;
  title: string;
  category: string;
  year: number;
  tagline?: string;
  tone?: string;
};

export const PROJECTS: Project[] = [
  { slug: "lowfield-house", title: "Lowfield House", category: "Hospitality", year: 2026, tone: "#6b7563" },
  { slug: "kiln-and-co", title: "Kiln & Co.", category: "Ceramics", year: 2026, tagline: "Ceramics, made slowly", tone: "#a8846a" },
  { slug: "harbour-archive", title: "Harbour Archive", category: "Culture", year: 2025, tagline: "A quiet home for forty years of photographs", tone: "#3f4a57" },
  { slug: "odu-furniture", title: "Odu Furniture", category: "Product", year: 2025, tone: "#8c8a7e" },
  { slug: "saltmarsh-inn", title: "Saltmarsh Inn", category: "Hospitality", year: 2025 },
  { slug: "paper-moon-press", title: "Paper Moon Press", category: "Culture", year: 2024 },
  { slug: "aro-bakehouse", title: "Aro Bakehouse", category: "Food", year: 2024 },
  { slug: "field-notes-radio", title: "Field Notes Radio", category: "Culture", year: 2023 },
];

export const getProject = (slug: string) =>
  PROJECTS.find((project) => project.slug === slug);

/** The case after this one (wraps around), for "Next case". */
export const getNextProject = (slug: string) => {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  return PROJECTS[(index + 1) % PROJECTS.length];
};
