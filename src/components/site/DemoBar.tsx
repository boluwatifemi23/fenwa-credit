import Link from "next/link";

export function DemoBar() {
  return (
    <div role="region" aria-label="Demo notice" className="bg-navy-950 px-4 py-2 text-center text-xs text-navy-100">
      <span className="font-semibold text-marigold-400">Demo product.</span> Fenwa Credit is fictional: no real loans, money or customers.{" "}
      <Link href="/console" className="font-semibold underline decoration-marigold-400 underline-offset-2 hover:text-white">See the ops console</Link>
    </div>
  );
}
