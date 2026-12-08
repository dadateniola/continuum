import Link from "next/link";

const Home = () => (
  <main className="min-h-[200vh] p-8">
    <h1 className="text-4xl">Home</h1>
    <nav className="mt-4 flex gap-4 underline">
      <Link href="/about">About</Link>
      {/* No prefetch: prefetching a missing page logs its 404 */}
      <Link href="/missing" prefetch={false}>
        A missing page
      </Link>
    </nav>
    <p data-far className="mt-[150vh]">
      Far down the page
    </p>
  </main>
);

export default Home;
