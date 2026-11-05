// Imports
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const GlasshouseCollection = () => (
  <PagePlaceholder
    counter="08 / 10"
    title="The collection"
    className="bg-glass-stone text-glass-ink"
    labelClassName="glass-label"
    titleClassName="max-w-[820px] text-[clamp(56px,6vw,92px)] leading-none tracking-[-0.045em]"
    links={[
      { href: "/glasshouse", label: "Home" },
      { href: "/glasshouse/enquire", label: "Get a quote" },
    ]}
  />
);

export default GlasshouseCollection;
