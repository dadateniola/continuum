// Imports
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const AtelierWork = () => (
  <PagePlaceholder
    counter="02 / 10"
    title="Work"
    className="bg-atelier-paper text-atelier-ink"
    labelClassName="atelier-label text-atelier-muted"
    titleClassName="text-[clamp(96px,16vw,240px)] leading-[0.85] tracking-[-0.06em]"
    links={[
      { href: "/atelier", label: "Home" },
      { href: "/atelier/work/harbour-archive", label: "Harbour Archive" },
    ]}
  />
);

export default AtelierWork;
