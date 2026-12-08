import Link from "next/link";

import {
  PROGRAMMING_PLATFORMS,
  RANKINGS_LIST,
  type ProgrammingPlatform,
  type ProgrammingSortKey,
} from "@campus-msot/core/dal";

import { numberValue, platformFields } from "./leaderboard-filter-fields";
import { LeaderboardTable } from "./leaderboard-table";

import type { RankingsPageData } from "@/lib/rankings-page";

import { ExportMenu } from "@/components/exports/export-menu";
import { buttonClasses } from "@/components/ui/button";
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

export function RankingsPageContent({ data }: { readonly data: RankingsPageData }) {
  const { platform, query, zone } = data;
  const base = `/${zone}/rankings/${platform}`;
  const now = new Date();
  const pageCount = Math.max(1, Math.ceil(data.filteredCount / 50));
  const href = (page: number) =>
    `${base}?${RANKINGS_LIST.toSearchParams({ ...query, page }).toString()}`;
  const exportHref = `/api/v1/exports/rankings.${platform}.csv?${RANKINGS_LIST.toSearchParams(query).toString()}`;
  const batchOptions = data.selectedCampusId
    ? data.batchOptions.filter((batch) => batch.campusId === data.selectedCampusId)
    : data.batchOptions;
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-text-muted">
              {zone === "hq" ? "Mirai HQ" : "Campus Admin"} · Rankings
            </p>
            <h1 className="text-2xl font-semibold">Programming rankings</h1>
            <p className="text-sm text-text-muted">
              {data.selectedCampusName ?? "All campuses"} · {data.scopeCount} active students
            </p>
          </div>
          <ExportMenu csvHref={exportHref} csvLabel="Export filtered CSV" />
        </div>
        <nav aria-label="Ranking platforms" className="flex flex-wrap gap-2">
          {PROGRAMMING_PLATFORMS.map((entry) => (
            <Link
              key={entry}
              href={`/${zone}/rankings/${entry}`}
              aria-current={entry === platform ? "page" : undefined}
              className={buttonClasses(entry === platform ? "primary" : "secondary", "sm")}
            >
              {labels[entry]}
            </Link>
          ))}
        </nav>
        <p
          className="text-sm text-text-muted"
          title={data.latestAt ? formatAbsolute(data.latestAt) : undefined}
        >
          Last updated: {data.latestAt ? formatRelative(data.latestAt, now) : "Not available"}
        </p>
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
        keepOnClear={zone === "admin" ? ["campusId"] : []}
        fields={[
          ...(zone === "hq"
            ? [
                {
                  kind: "select" as const,
                  name: "campusId",
                  label: "Campus",
                  value: data.selectedCampusId ?? "",
                  emptyValue: "",
                  options: [
                    { value: "", label: "All campuses" },
                    ...data.campusOptions.map((campus) => ({
                      value: campus.id,
                      label: campus.label,
                    })),
                  ],
                  resets: ["batchId", "section"],
                },
              ]
            : []),
          {
            kind: "select",
            name: "batchId",
            label: "Batch",
            value: query.filters.batchId ?? "",
            emptyValue: "",
            options: [
              { value: "", label: "All batches" },
              ...batchOptions.map((batch) => ({ value: batch.id, label: batch.label })),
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
          {
            kind: "number",
            name: "minRating",
            label: "Minimum rating",
            value: numberValue(query.filters.minRating),
            min: 0,
          },
          ...platformFields(platform, query.filters),
          {
            kind: "checkbox",
            name: "excludeStale",
            label: "Exclude stale data",
            checked: query.filters.excludeStale ?? false,
          },
        ]}
      />

      <LeaderboardTable platform={platform} rows={data.rows} now={now} zone={zone} />

      <nav aria-label="Ranking pages" className="flex items-center justify-between gap-3">
        {query.page > 1 ? (
          <Link href={href(query.page - 1)} className={buttonClasses("secondary", "sm")}>
            Previous
          </Link>
        ) : (
          <span />
        )}
        <span className="text-sm text-text-muted">
          Page {Math.min(query.page, pageCount)} of {pageCount} · {data.filteredCount} students
        </span>
        {query.page < pageCount ? (
          <Link href={href(query.page + 1)} className={buttonClasses("secondary", "sm")}>
            Next
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
