// Imports
import { PROJECTS } from "./data";
import { LightboxTest } from "@/components/demo/portal-tests";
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
      // Cases by number; the title shows on hover (and in the debug panel)
      ...PROJECTS.map(({ slug, title }, index) => ({
        href: `/atelier/work/${slug}`,
        label: String(index + 1).padStart(2, "0"),
        title,
      })),
    ]}
  >
    {/* Portal test: lightbox with a link inside */}
    <LightboxTest {...PROJECTS[1]} />
  </PagePlaceholder>
);

export default AtelierWork;
