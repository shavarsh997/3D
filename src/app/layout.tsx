import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Apartment Projects",
  description: "Architectural foundation for apartment planning projects",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
            <Link href="/dashboard" className="font-semibold">
              Apartment Projects
            </Link>
            <Link
              href="/projects"
              className="text-sm text-slate-600 hover:text-slate-950"
            >
              Projects
            </Link>
            <Link
              href="/3d-demo"
              className="text-sm text-slate-600 hover:text-slate-950"
            >
              3D demo
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
      </body>
    </html>
  );
}
