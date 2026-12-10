import Link from "next/link";

/** Fallback for paths outside any locale (the proxy normally prevents this). */
export default function RootNotFound() {
  return (
    <html lang="uz">
      <body className="flex min-h-screen flex-col items-start justify-end bg-ink p-[var(--gutter)] pb-20 font-sans text-paper">
        <p className="font-mono text-sm text-lapis-bright">404</p>
        <h1 className="mt-4 text-5xl display">Sahifa topilmadi</h1>
        <Link
          href="/uz"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-paper px-6 text-sm font-medium text-ink"
        >
          ← Bosh sahifa
        </Link>
      </body>
    </html>
  );
}
