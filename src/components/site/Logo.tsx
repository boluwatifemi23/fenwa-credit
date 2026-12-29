import Link from "next/link";

export function Mark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" className="fill-navy-800" />
      <path d="M20 46V18h24v7H28v6h13v7H28v8z" className="fill-marigold-500" />
    </svg>
  );
}

export function Logo({ dark = false, href = "/" }: { dark?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Fenwa Credit home">
      <Mark />
      <span className={`display text-xl font-bold ${dark ? "text-white" : "text-navy-900"}`}>Fenwa<span className="text-marigold-500">.</span></span>
    </Link>
  );
}
