// Imports
import Link from "next/link";

const Home = () => {
  return (
    <section className="min-h-screen px-6 custom-flex-center flex-col gap-6 text-center text-ink">
      <h1 className="text-6xl font-medium tracking-tight">Home</h1>

      <p className="max-w-md text-ink/60">
        Add pages in <code>site/routes.tsx</code>, transitions in{" "}
        <code>site/transitions.ts</code>.
      </p>

      <Link href="/about" className="underline underline-offset-4">
        Go to About
      </Link>
    </section>
  );
};

export default Home;
