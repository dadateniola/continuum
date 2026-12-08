// Stand-in pages for the other examples. Real pages are ordinary React
// components: they get `params` and render whatever they like.

// Imports
import Link from "next/link";
import type { RouteComponentProps } from "@/transition";

export const Home = () => (
  <main>
    <h1>Home</h1>
    <Link href="/about">About</Link>
  </main>
);

export const About = () => (
  <main>
    <h1>About</h1>
    <Link href="/">Home</Link>
  </main>
);

export const Work = () => (
  <main>
    <h1>Work</h1>
  </main>
);

export const Project = ({ params }: RouteComponentProps) => (
  <main>
    <h1>{params.slug}</h1>
  </main>
);
