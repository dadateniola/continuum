// Imports
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const GlasshouseHome = () => (
  <PagePlaceholder
    counter="07 / 10"
    title="Glass for people who build with intent."
    className="bg-glass-stone text-glass-ink"
    labelClassName="glass-label"
    titleClassName="max-w-[820px] text-[clamp(56px,6vw,92px)] leading-none tracking-[-0.045em]"
    links={[
      { href: "/glasshouse/collection", label: "Collection" },
      { href: "/glasshouse/enquire", label: "Get a quote" },
    ]}
  />
);

export default GlasshouseHome;
