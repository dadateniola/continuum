// Reserve journal entries. Each one gets a page at /reserve/journal/<slug>.

export type JournalEntry = {
  slug: string;
  number: number;
  title: string;
  filedUnder: string[];
};

export const JOURNAL: JournalEntry[] = [
  {
    slug: "the-night-the-river-rose",
    number: 14,
    title: "The night the river rose",
    filedUnder: ["Weather", "Wildlife"],
  },
];

export const getJournalEntry = (slug: string) =>
  JOURNAL.find((entry) => entry.slug === slug);
