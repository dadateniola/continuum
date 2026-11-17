// Imports
import { SheetTest } from "@/components/demo/portal-tests";
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const GlasshouseEnquire = () => (
  <PagePlaceholder
    counter="09 / 10"
    title="Start a project"
    className="bg-glass-stone text-glass-ink"
    labelClassName="glass-label"
    titleClassName="max-w-[820px] text-[clamp(56px,6vw,92px)] leading-none tracking-[-0.045em]"
    links={[
      { href: "/glasshouse", label: "Home" },
      { href: "/glasshouse/collection", label: "Collection" },
    ]}
  >
    {/* Portal test: sheet with a link inside */}
    <SheetTest />
  </PagePlaceholder>
);

export default GlasshouseEnquire;
