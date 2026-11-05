// Imports
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const AtelierHome = () => (
  <PagePlaceholder
    counter="01 / 10"
    title="Atelier"
    className="bg-atelier-paper text-atelier-ink"
    labelClassName="atelier-label text-atelier-muted"
    titleClassName="text-[clamp(96px,16vw,240px)] leading-[0.85] tracking-[-0.06em]"
    links={[
      { href: "/atelier/work", label: "Work" },
    ]}
  />
);

export default AtelierHome;
