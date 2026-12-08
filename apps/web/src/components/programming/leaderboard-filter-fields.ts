import type { ListFilterField } from "@/components/ui/list-filters";
import type { ProgrammingPlatform } from "@campus-msot/core/dal";

/** The platform-only filter values both leaderboards share. */
interface PlatformFilterValues {
  readonly minSolved?: number | null;
  readonly badge?: string | null;
  readonly rankTitle?: string | null;
  readonly stars?: number | null;
}

export const numberValue = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : String(value);

/** Filters that only one platform has. */
export function platformFields(
  platform: ProgrammingPlatform,
  filters: PlatformFilterValues,
): ListFilterField[] {
  if (platform === "leetcode")
    return [
      {
        kind: "number",
        name: "minSolved",
        label: "Minimum solved",
        value: numberValue(filters.minSolved),
        min: 0,
      },
      { kind: "text", name: "badge", label: "Badge", value: filters.badge ?? "", maxLength: 100 },
    ];
  if (platform === "codeforces")
    return [
      {
        kind: "text",
        name: "rankTitle",
        label: "Rank title",
        value: filters.rankTitle ?? "",
        maxLength: 100,
      },
    ];
  return [
    {
      kind: "number",
      name: "stars",
      label: "Stars",
      value: numberValue(filters.stars),
      min: 0,
      max: 7,
    },
  ];
}
