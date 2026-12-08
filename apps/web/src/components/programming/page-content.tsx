import Link from "next/link";

import {
  PROGRAMMING_LIST,
  PROGRAMMING_PLATFORMS,
  type ProgrammingLeaderboard,
  type ProgrammingPlatform,
  type ProgrammingSortKey,
} from "@campus-msot/core/dal";

import { numberValue, platformFields } from "./leaderboard-filter-fields";
import { LeaderboardTable } from "./leaderboard-table";

import { buttonClasses } from "@/components/ui/button";
import { DataStateBadge } from "@/components/ui/data-state-badge";
import { ListFilters } from "@/components/ui/list-filters";
import { formatAbsolute, formatRelative } from "@/lib/format-time";

const labels: Readonly<Record<ProgrammingPlatform, string>> = {
  leetcode: "LeetCode",
  codeforces: "Codeforces",
  codechef: "CodeChef",
};

const sortOptions: Readonly<
  Record<ProgrammingPlatform, readonly (readonly [ProgrammingSortKey, string])[]>
> = {
  leetcode: [
    ["problemPoints", "Problem points"],
    ["contestRating", "Contest rating"],
    ["solvedTotal", "Total solved"],
    ["solvedHard", "Hard solved"],
  ],
  codeforces: [
    ["rating", "Current rating"],
    ["maxRating", "Max rating"],
    ["solvedTotal", "Solved"],
    ["contestsCount", "Contests"],
  ],
  codechef: [
    ["rating", "Current rating"],
    ["maxRating", "Highest rating"],
    ["stars", "Stars"],
    ["solvedTotal", "Solved"],
  ],
};

function ScopeBadge({ data }: { readonly data: ProgrammingLeaderboard }) {
  const own = data.ownRow;
  const text =
    data.scopeKind === "cohort"
      ? `Your cohort: ${own.campusName} · ${own.batchLabel} (${data.scopeCount} students)`
      : data.scopeKind === "campus"
        ? `Your campus: ${own.campusName} (${data.scopeCount} students)`
        : `All campuses (${data.scopeCount} students)`;
  return (
    <p
      className="inline-flex rounded-full border border-border-subtle bg-surface-sunken px-3 py-1 text-sm"
      data-testid="programming-scope"
    >
      {text}
    </p>
  );
}

export function ProgrammingPageContent({ data }: { readonly data: ProgrammingLeaderboard }) {
  const { platform, query, ownRow } = data;
  const base = `/app/programming/${platform}`;
  const now = new Date();
  const pageCount = Math.max(1, Math.ceil(data.filteredCount / 50));
  const href = (page: number) =>
    `${base}?${PROGRAMMING_LIST.toSearchParams({ ...query, page }).toString()}`;
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <header className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold">Programming</h1>
        </div>
        <nav aria-label="Programming platforms" className="flex flex-wrap gap-2">
          {PROGRAMMING_PLATFORMS.map((entry) => (
            <Link
              key={entry}
              href={`/app/programming/${entry}`}
              aria-current={entry === platform ? "page" : undefined}
              className={buttonClasses(entry === platform ? "primary" : "secondary", "sm")}
            >
              {labels[entry]}
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <ScopeBadge data={data} />
          <DataStateBadge
            state={ownRow.state}
            at={ownRow.lastSuccessAt ?? ownRow.asOf}
            reason={ownRow.failureReason ?? undefined}
            now={now}
          />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-text-muted">
          <p>
            {ownRow.rank === null
              ? `You: Unranked of ${data.scopeCount}`
              : `You: #${ownRow.rank} of ${data.scopeCount}`}
          </p>
          <p title={data.latestAt ? formatAbsolute(data.latestAt) : undefined}>
            Last updated: {data.latestAt ? formatRelative(data.latestAt, now) : "Not available"}
          </p>
        </div>
      </header>

      <ListFilters
        search={{ param: "name", label: "Student name", value: query.filters.name ?? "" }}
        sort={{
          param: "sort",
          label: "Ranking metric",
          value: query.sort.key,
          options: sortOptions[platform].map(([value, label]) => ({ value, label })),
        }}
        collapsed
        fields={[
          {
            kind: "select",
            name: "view",
            label: "Campus",
            value: query.filters.view ?? "all",
            emptyValue: "all",
            options: [
              { value: "all", label: "All campuses" },
              { value: "campus", label: `My campus (${ownRow.campusName})` },
            ],
          },
          {
            kind: "select",
            name: "section",
            label: "Section",
            value: query.filters.section ?? "",
            emptyValue: "",
            options: [
              { value: "", label: "All sections" },
              ...data.sections.map((section) => ({ value: section.id, label: section.label })),
            ],
          },
          {
            kind: "select",
            name: "linked",
            label: "Linked profiles",
            value: query.filters.linked ?? "all",
            emptyValue: "all",
            options: [
              { value: "all", label: "Include not linked" },
              { value: "only", label: "Linked only" },
            ],
          },
          ...platformFields(platform, query.filters),
          {
            kind: "number",
            name: "minRating",
            label: "Minimum rating",
            value: numberValue(query.filters.minRating),
            min: 0,
          },
          {
            kind: "checkbox",
            name: "excludeStale",
            label: "Exclude stale",
            checked: query.filters.excludeStale === true,
          },
        ]}
      />

      <LeaderboardTable platform={platform} ownRow={ownRow} rows={data.rows} now={now} />

      <nav aria-label="Leaderboard pagination" className="flex items-center justify-between gap-4">
        <span className="text-sm text-text-muted">
          Page {Math.min(query.page, pageCount)} of {pageCount}
        </span>
        <div className="flex gap-2">
          {query.page > 1 ? (
            <Link className={buttonClasses("secondary", "sm")} href={href(query.page - 1)}>
              Previous
            </Link>
          ) : null}
          {query.page < pageCount ? (
            <Link className={buttonClasses("secondary", "sm")} href={href(query.page + 1)}>
              Next
            </Link>
          ) : null}
        </div>
      </nav>
    </div>
  );
}
