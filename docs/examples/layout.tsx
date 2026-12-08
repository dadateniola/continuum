// docs/examples/layout.tsx
import Shell from "./shell";

const PagesLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <Shell />
    {children}
  </>
);

export default PagesLayout;
