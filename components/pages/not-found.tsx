// Imports
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const NotFound = () => (
  <PagePlaceholder
    counter="404"
    title="Not found"
    className="bg-background text-index-text"
    labelClassName="index-label text-index-muted"
    titleClassName="text-[clamp(72px,12vw,180px)] leading-[0.86] tracking-[-0.055em]"
    links={[{ href: "/", label: "Back to the index" }]}
  />
);

export default NotFound;
