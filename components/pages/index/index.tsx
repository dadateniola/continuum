// Imports
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const IndexPage = () => (
  <PagePlaceholder
    counter="00 / 10 — Index"
    title="Continuum"
    className="bg-background text-index-text"
    labelClassName="index-label text-index-muted"
    titleClassName="text-[clamp(84px,15.6vw,232px)] leading-[0.86] tracking-[-0.055em]"
    links={[
      { href: "/atelier", label: "I — Atelier" },
      { href: "/reserve", label: "II — Reserve" },
      { href: "/glasshouse", label: "III — Glasshouse" },
    ]}
  />
);

export default IndexPage;
