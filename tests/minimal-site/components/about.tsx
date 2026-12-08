import Link from "next/link";

const About = () => (
  <main className="p-8">
    <h1 className="text-4xl">About</h1>
    <Link href="/" className="mt-4 inline-block underline">
      Home
    </Link>
  </main>
);

export default About;
