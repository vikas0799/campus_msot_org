import Link from "next/link";

import type { Metadata } from "next";

import { buttonClasses } from "@/components/ui/button";

// Next adds <meta name="robots" content="noindex"> to 404 responses itself.
export const metadata: Metadata = {
  title: "Page not found",
};

/** Global 404 (Next 16 `not-found.js`), also used by notFound() calls without a nearer boundary. */
export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-4 px-6 py-16"
    >
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="text-text-muted">
        The page you asked for does not exist, or it is not available yet (error 404).
      </p>
      <Link href="/" className={buttonClasses("secondary", "md", "self-start")}>
        Go to the home page
      </Link>
    </main>
  );
}
