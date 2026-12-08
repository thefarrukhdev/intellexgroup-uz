import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="uz">
      <body className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center text-slate-900">
        <p className="text-sm font-bold uppercase tracking-widest text-[#065bf8]">
          404
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Sahifa topilmadi
        </h1>
        <Link
          href="/uz"
          className="mt-6 inline-flex rounded-full bg-[#065bf8] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0047d4]"
        >
          Bosh sahifaga qaytish
        </Link>
      </body>
    </html>
  );
}
