import Link from "next/link";

import { LoadingRegion, Skeleton } from "@/components/ui/feedback";
import { StatusChip } from "@/components/ui/status-chip";
import { cn } from "@/lib/cn";

export interface StudentBentoData {
  readonly readiness: {
    readonly total: number;
    readonly category: "Ready" | "Almost" | "Needs Work";
    readonly next: { readonly name: "Ready" | "Almost"; readonly points: number } | null;
  } | null;
  readonly leetcode: {
    readonly linked: boolean;
    readonly rank: number | null;
    readonly scopeCount: number;
    readonly streak: number | null;
    readonly contests: number | null;
  };
  readonly github: {
    readonly linked: boolean;
    readonly weeks: readonly { readonly start: Date; readonly count: number }[];
    readonly prsThisMonth: number;
  };
  readonly deadline: {
    readonly id: string;
    readonly title: string;
    readonly organiser: string;
    readonly deadlineAt: Date;
    readonly daysLeft: number;
  } | null;
  readonly products: number;
}

const PROFILE_LINKS = "/app/me/profile#links-heading";

// One class string per tile slot: DOM order is the phone order, desktop places tiles explicitly.
const SLOT = {
  readiness: "sm:col-span-2 lg:col-start-1 lg:row-start-1 lg:row-span-2",
  rank: "lg:col-start-3 lg:row-start-1",
  deadline: "lg:col-start-3 lg:col-span-2 lg:row-start-2",
  openSource: "sm:col-span-2 lg:col-start-1 lg:col-span-3 lg:row-start-3",
  activity: "lg:col-start-4 lg:row-start-1",
  products: "lg:col-start-4 lg:row-start-3",
} as const;

const GRID = "grid grid-cols-1 gap-[10px] sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[78px]";
const TILE =
  "flex min-w-0 flex-col justify-between gap-1 rounded-card border border-card-border bg-surface-raised p-3";
const LINK_TILE = `${TILE} items-stretch no-underline hover:border-border-strong`;
const LABEL = "text-sm text-text-muted";
const FIGURE = "text-2xl font-semibold tabular-nums";
const ACTION = "text-sm font-medium text-accent-text underline";

function points(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function daysLeft(days: number): string {
  if (days === 0) return "Closes today";
  return days === 1 ? "1 day left" : `${days} days left`;
}

function weekLabel(start: Date): string {
  return start.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** Neutral steps of the text colour over the card, so the strip follows light and dark mode. */
function tone(count: number): string {
  const mix = count === 0 ? 0 : Math.min(85, 20 + count * 20);
  return `color-mix(in srgb, var(--foreground) ${mix}%, var(--surface-sunken))`;
}

function EmptyTile({
  slot,
  label,
  text,
  action,
  href,
}: {
  slot: string;
  label: string;
  text?: string;
  action: string;
  href: string;
}) {
  return (
    <div className={cn(TILE, slot)}>
      <p className={LABEL}>{label}</p>
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
        {text ? <span>{text}</span> : null}
        <Link href={href} className={ACTION}>
          {action}
        </Link>
      </p>
    </div>
  );
}

function ReadinessTile({ readiness }: { readiness: NonNullable<StudentBentoData["readiness"]> }) {
  const chipTone =
    readiness.category === "Ready"
      ? "ready"
      : readiness.category === "Almost"
        ? "almost"
        : "needs-work";
  return (
    <Link href="/app/me/readiness" className={cn(LINK_TILE, "gap-3 p-4", SLOT.readiness)}>
      <span className="flex flex-wrap items-start justify-between gap-2">
        <span className={LABEL}>Readiness</span>
        <StatusChip tone={chipTone} size="sm">
          {readiness.category}
        </StatusChip>
      </span>
      <span className="flex flex-col gap-2">
        <span className="text-4xl font-semibold tabular-nums">
          {points(readiness.total)}
          <span className="text-xl font-normal text-text-muted"> / 100</span>
        </span>
        <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface-sunken">
          <span
            className="block h-full rounded-full bg-primary-solid"
            style={{ width: `${Math.min(100, Math.max(0, readiness.total))}%` }}
          />
        </span>
        <span className="text-sm text-text-muted">
          {readiness.next
            ? `${points(readiness.next.points)} points to ${readiness.next.name}`
            : "You are in the top category"}
        </span>
      </span>
    </Link>
  );
}

function ActivityTile({ data }: { data: StudentBentoData }) {
  const { leetcode, github } = data;
  const value = leetcode.streak ?? leetcode.contests;
  if (value !== null) {
    const streak = leetcode.streak !== null;
    return (
      <Link href="/app/programming/leetcode" className={cn(LINK_TILE, SLOT.activity)}>
        <span className={LABEL}>{streak ? "LeetCode streak" : "LeetCode contests"}</span>
        <span className={FIGURE}>
          {value}
          {streak ? (
            <span className="text-sm font-normal text-text-muted">
              {value === 1 ? " day" : " days"}
            </span>
          ) : null}
        </span>
      </Link>
    );
  }
  if (!github.linked)
    return (
      <EmptyTile
        slot={SLOT.activity}
        label="Open source PRs this month"
        action="Link your GitHub"
        href={PROFILE_LINKS}
      />
    );
  return (
    <Link href="/app/open-source" className={cn(LINK_TILE, SLOT.activity)}>
      <span className={LABEL}>Open source PRs this month</span>
      <span className={FIGURE}>{github.prsThisMonth}</span>
    </Link>
  );
}

/** The student home overview: readiness, rank, next deadline, open source, activity, products. */
export function StudentBento({ data }: { data: StudentBentoData }) {
  const { readiness, leetcode, github, deadline } = data;
  const total = github.weeks.reduce((sum, week) => sum + week.count, 0);
  return (
    <section aria-labelledby="overview-heading">
      <h2 id="overview-heading" className="sr-only">
        Overview
      </h2>
      <div className={GRID} data-testid="student-bento">
        {readiness ? (
          <ReadinessTile readiness={readiness} />
        ) : (
          <EmptyTile
            slot={cn("p-4", SLOT.readiness)}
            label="Readiness"
            text="Your score appears after your first recomputation."
            action="Add your first project"
            href="/app/me/work/new?kind=project"
          />
        )}

        {leetcode.linked ? (
          <Link href="/app/programming/leetcode" className={cn(LINK_TILE, SLOT.rank)}>
            <span className={LABEL}>LeetCode rank</span>
            <span className={FIGURE}>
              {leetcode.rank === null ? "Unranked" : `#${leetcode.rank}`}
              <span className="text-sm font-normal text-text-muted"> of {leetcode.scopeCount}</span>
            </span>
          </Link>
        ) : (
          <EmptyTile
            slot={SLOT.rank}
            label="LeetCode rank"
            action="Link your LeetCode"
            href={PROFILE_LINKS}
          />
        )}

        {deadline ? (
          <Link
            href={`/app/opportunities/item/${deadline.id}`}
            className={cn(LINK_TILE, "flex-row items-center gap-4", SLOT.deadline)}
          >
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className={LABEL}>Next deadline</span>
              <span className="truncate font-medium">{deadline.title}</span>
              <span className="truncate text-sm text-text-muted">{deadline.organiser}</span>
            </span>
            <time
              dateTime={deadline.deadlineAt.toISOString()}
              className="ml-auto shrink-0 text-right text-xl font-semibold whitespace-nowrap tabular-nums"
            >
              {daysLeft(deadline.daysLeft)}
            </time>
          </Link>
        ) : (
          <EmptyTile
            slot={SLOT.deadline}
            label="Next deadline"
            text="No open deadlines right now."
            action="Browse opportunities"
            href="/app/opportunities"
          />
        )}

        {github.linked ? (
          <Link href="/app/open-source" className={cn(LINK_TILE, SLOT.openSource)}>
            <span className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className={LABEL}>Open source: pull requests opened per week</span>
              <span className="text-sm tabular-nums">
                {total} in {github.weeks.length} weeks
              </span>
            </span>
            <ol className="grid grid-cols-12 gap-1" aria-label="Pull requests opened per week">
              {github.weeks.map((week) => (
                <li
                  key={week.start.toISOString()}
                  className="h-5 rounded-[3px] border border-border-subtle"
                  style={{ backgroundColor: tone(week.count) }}
                >
                  <span className="sr-only">
                    Week of {weekLabel(week.start)}: {week.count}
                  </span>
                </li>
              ))}
            </ol>
          </Link>
        ) : (
          <EmptyTile
            slot={SLOT.openSource}
            label="Open source"
            text="Weekly pull requests show here once GitHub is linked."
            action="Link your GitHub"
            href={PROFILE_LINKS}
          />
        )}

        <ActivityTile data={data} />

        {data.products > 0 ? (
          <Link href="/app/products?mine=1" className={cn(LINK_TILE, SLOT.products)}>
            <span className={LABEL}>Your products</span>
            <span className={FIGURE}>{data.products}</span>
          </Link>
        ) : (
          <EmptyTile
            slot={SLOT.products}
            label="Your products"
            action="Add your product"
            href="/app/products/new"
          />
        )}
      </div>
    </section>
  );
}

export function StudentBentoSkeleton() {
  return (
    <LoadingRegion label="your overview" className={GRID}>
      {Object.values(SLOT).map((slot) => (
        <Skeleton key={slot} className={cn("h-[78px] lg:h-auto", slot)} />
      ))}
    </LoadingRegion>
  );
}
