// Types
import type { RouteComponentProps } from "@/transition";

// Imports
import { getJournalEntry } from "./data";
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const ReserveJournal = ({ params }: RouteComponentProps) => {
  // The route only matches listed slugs, so the entry always exists.
  const entry = getJournalEntry(params.slug)!;

  return (
    <PagePlaceholder
      counter="06 / 10"
      title={entry.title}
      className="bg-reserve-blush text-reserve-ink font-hanken"
      labelClassName="reserve-caps text-reserve-muted"
      titleClassName="reserve-serif max-w-[1100px] text-[clamp(72px,8.4vw,128px)] leading-[0.95]"
      links={[
        { href: "/reserve/collection", label: "← Collection" },
        { href: "/reserve", label: "Landing" },
      ]}
    />
  );
};

export default ReserveJournal;
