// Imports
import { FloatingButtonTest } from "@/components/demo/portal-tests";
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const ReserveLanding = () => (
  <PagePlaceholder
    counter="04 / 10"
    title="Quiet Abundance"
    className="bg-reserve-blush text-reserve-ink font-hanken"
    labelClassName="reserve-caps text-reserve-muted"
    titleClassName="reserve-serif text-[clamp(80px,9.6vw,148px)] leading-[0.95] uppercase"
    links={[
      { href: "/reserve/collection", label: "Collection" },
      { href: "/reserve/journal/the-night-the-river-rose", label: "Journal" },
    ]}
  >
    {/* Portal test: page-owned floating button */}
    <FloatingButtonTest />
  </PagePlaceholder>
);

export default ReserveLanding;
