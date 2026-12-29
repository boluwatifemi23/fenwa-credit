import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="display text-6xl font-bold text-navy-900">Not found</h1>
        <p className="mt-3 text-muted">That page doesn't exist.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-navy-800 px-6 py-3 font-semibold text-white">Go home</Link>
      </div>
    </main>
  );
}
