// Imports
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const ReserveCollection = () => (
  <PagePlaceholder
    counter="05 / 10"
    title="Three ways to stay"
    className="bg-reserve-forest text-reserve-cream font-hanken"
    labelClassName="reserve-caps opacity-80"
    titleClassName="reserve-serif text-[clamp(80px,9vw,136px)] leading-[0.92] uppercase"
    links={[
      { href: "/reserve", label: "Landing" },
      { href: "/reserve/journal/the-night-the-river-rose", label: "Journal" },
    ]}
  />
);

export default ReserveCollection;
