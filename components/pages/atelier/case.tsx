// Types
import type { RouteComponentProps } from "@/transition";

// Imports
import { getNextProject, getProject } from "./data";
import { PagePlaceholder } from "@/components/ui/page-placeholder";

const AtelierCase = ({ params }: RouteComponentProps) => {
  // The route only matches listed slugs, so the project always exists.
  const project = getProject(params.slug)!;
  const next = getNextProject(project.slug);

  return (
    <div style={{ backgroundColor: project.tone }} className="bg-atelier-ink">
      <PagePlaceholder
        counter="03 / 10"
        title={project.title}
        className="text-atelier-light"
        labelClassName="atelier-label opacity-80"
        titleClassName="text-[clamp(90px,11vw,168px)] leading-[0.88] tracking-[-0.06em]"
        links={[
          { href: "/atelier/work", label: "Close" },
          { href: `/atelier/work/${next.slug}`, label: `Next: ${next.title}` },
        ]}
      />
    </div>
  );
};

export default AtelierCase;
