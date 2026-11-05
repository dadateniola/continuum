// Imports
import Link from "next/link";

const NotFound = () => {
  return (
    <section className="min-h-screen px-6 custom-flex-center flex-col gap-6 text-center text-ink">
      <h1 className="text-6xl font-medium tracking-tight">404</h1>

      <p className="max-w-md text-ink/60">This page doesn&apos;t exist.</p>

      <Link href="/" className="underline underline-offset-4">
        Back home
      </Link>
    </section>
  );
};

export default NotFound;
