// Imports
import AppShell from "@/components/shell/app-shell";

// Server layout. It must render {children}: that is what makes Next run the
// catch-all page, so notFound() can set the 404 status. Children render null.
const PagesLayout = ({ children }: LayoutProps<"/">) => {
  return (
    <>
      <AppShell />
      {children}
    </>
  );
};

export default PagesLayout;