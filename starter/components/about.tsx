// Imports
import Link from "next/link";

const About = () => (
  <main className="min-h-dvh px-6 py-24 md:px-12">
    <h1 className="text-6xl font-semibold tracking-tight md:text-8xl">About</h1>
    <p className="mt-8 max-w-md text-lg opacity-70">
      A second page, so there is somewhere to go.
    </p>
    <Link href="/" className="mt-8 inline-block underline">
      Home
    </Link>
  </main>
);

export default About;
