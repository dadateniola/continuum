// Imports
import Shell from "../../shell";

// The engine renders every page inside <Shell />. {children} lets Next run
// the catch-all page, which only sets the status code (404 for unknown paths).
const PagesLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <Shell />
    {children}
  </>
);

export default PagesLayout;
