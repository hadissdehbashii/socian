import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24">
      <h1 className="font-serif text-4xl text-paper">This page is not in the socion.</h1>
      <p className="mt-4 text-muted">The route does not exist, or the type code was misspelled.</p>
      <Link href="/explore" className="mt-6 inline-block text-gilt">
        Back to the hub
      </Link>
    </div>
  );
}
