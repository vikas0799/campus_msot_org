import Link from "next/link";

import { ANONYMOUS_VIEWER, scopeFor } from "@campus-msot/core/authz";
import { listActivePublicCampuses } from "@campus-msot/core/dal";
import { listPublicLandingCards } from "@campus-msot/core/landing";

import { buttonClasses } from "@/components/ui/button";
import { SafeExternalLink } from "@/components/ui/safe-external-link";
import { StatusChip } from "@/components/ui/status-chip";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { enforceSuperAdminMfaSetup } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const ctx = await enforceSuperAdminMfaSetup();
  const session = ctx?.session ?? null;

  const campusScope = await scopeFor(ANONYMOUS_VIEWER, "campus_public", "read");
  const publicScope = await scopeFor(ANONYMOUS_VIEWER, "public", "read");
  const [campuses, landingCards] = await Promise.all([
    listActivePublicCampuses(campusScope),
    listPublicLandingCards(publicScope),
  ]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs tracking-wider uppercase text-text-muted">
          Mirai School of Technology
        </p>
        <ThemeToggle />
      </div>

      <section className="resend-dot-grid relative flex flex-col gap-5 rounded-card border border-border-subtle bg-card-bg p-6 sm:p-8">
        <div className="flex flex-col gap-3">
          <div className="resend-icon-badge inline-flex size-12 items-center justify-center rounded-card border border-border-subtle bg-surface-raised text-foreground">
            <span className="font-mono text-sm font-semibold tracking-tight">CM</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Campus MSOT</h1>
          <p className="max-w-prose text-base text-text-muted">
            Students track their coding, open-source work and placement readiness here, and find
            opportunities open to their campus. Campus teams and Mirai HQ use it to run each
            campus.
          </p>
        </div>

        {session ? (
          <section
            aria-label="Account session"
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border-subtle bg-surface-raised p-4"
          >
            <p className="text-sm">
              Signed in as <span className="font-medium">{session.user.email}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {ctx?.grants.some((g) => g.role === "super_admin") ? (
                <Link href="/hq" className={buttonClasses("primary", "sm")}>
                  Open HQ console
                </Link>
              ) : null}
              {ctx?.grants.some((g) => g.role === "campus_admin") ? (
                <Link href="/admin" className={buttonClasses("primary", "sm")}>
                  Open campus admin
                </Link>
              ) : null}
              <Link href="/app" className={buttonClasses("secondary", "sm")}>
                Open member portal
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between gap-4 rounded-card border border-border-subtle bg-surface-raised p-5 transition-colors hover:border-border-strong">
              <div className="flex flex-col gap-1.5">
                <h2 className="text-xl font-semibold">Student sign-in</h2>
                <p className="text-sm text-text-muted">
                  Already activated your Mirai account? Sign in with your campus credentials.
                </p>
              </div>
              <div>
                <Link href="/login" className={buttonClasses("primary", "md")}>
                  Sign in
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-card border border-border-subtle bg-surface-raised p-5 transition-colors hover:border-border-strong">
              <div className="flex flex-col gap-1.5">
                <h2 className="text-xl font-semibold">Activate your account</h2>
                <p className="text-sm text-text-muted">
                  Invited on a Mirai student roster? Verify your email and roll number to activate
                  your account.
                </p>
              </div>
              <div>
                <Link href="/activate" className={buttonClasses("secondary", "md")}>
                  Activate account
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3 rounded-card border border-border-subtle bg-card-bg p-6 transition-colors hover:border-border-strong">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">Interview Practice</h2>
          <StatusChip tone="neutral" size="sm">
            Preview
          </StatusChip>
        </div>
        <p className="text-sm text-text-muted">
          Browse the interview topic tracks and roadmaps. Free, no login needed. Lessons and
          practice questions are on the way.
        </p>
        <div>
          <Link href="/practice" className={buttonClasses("secondary", "sm")}>
            Browse the tracks
          </Link>
        </div>
      </section>

      {landingCards.length > 0 ? (
        <section aria-label="From Mirai HQ" className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">From Mirai HQ</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {landingCards.map((card) => (
              <li
                key={card.id}
                className="flex flex-col justify-between gap-3 rounded-card border border-border-subtle bg-card-bg p-5"
              >
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold">{card.title}</h3>
                  <p className="text-sm text-text-muted">{card.description}</p>
                  {card.imageUrl ? (
                    <p className="text-xs">
                      <SafeExternalLink href={card.imageUrl}>View image</SafeExternalLink>
                    </p>
                  ) : null}
                </div>
                <div className="text-sm">
                  {card.link.startsWith("/") ? (
                    <Link
                      href={card.link}
                      className="font-medium text-accent-text hover:underline"
                    >
                      Read more →
                    </Link>
                  ) : (
                    <SafeExternalLink href={card.link}>Read more</SafeExternalLink>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {campuses.length > 0 ? (
        <section aria-label="Campuses" className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Mirai campuses</h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {campuses.map((c) => {
              const slug = String(c.slug ?? "");
              const title = String(c.displayLabel ?? c.name ?? slug);
              const location = [c.city, c.state].filter(Boolean).join(", ");
              return (
                <li key={slug}>
                  <Link
                    href={`/campuses/${encodeURIComponent(slug)}`}
                    className="flex h-full flex-col gap-1 rounded-card border border-border-subtle bg-card-bg p-4 hover:border-border-strong"
                  >
                    <span className="font-medium text-foreground">{title}</span>
                    {location ? <span className="text-xs text-text-muted">{location}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
