import Link from "next/link";

import { BookmarkButton } from "./bookmark-button";

import type { OpportunityFilters, OpportunityRecord } from "@campus-msot/core/opportunities";

import { ListFilters, type ListFilterField } from "@/components/ui/list-filters";
import { SafeExternalLink } from "@/components/ui/safe-external-link";

const TABS = [
  ["hackathons", "Hackathons"],
  ["fellowships", "Fellowships"],
  ["internships", "Internships"],
  ["jobs", "Jobs"],
  ["other", "Other"],
] as const;

function deadlineLabel(date: Date | null, now: Date): string {
  if (!date) return "No deadline stated";
  const days = Math.ceil((date.getTime() - now.getTime()) / 86400000);
  if (days <= 0) return "Closes today";
  if (days === 1) return "Closes tomorrow";
  return `Closes in ${days} days`;
}
function amount(value: string): string {
  const number = Number(value);
  return number >= 1000 ? `${Number((number / 1000).toFixed(1))}k` : String(number);
}
export function compensation(item: OpportunityRecord): string {
  if (item.isPaid === false) return "Unpaid";
  if (item.compMin === null && item.compMax === null) return "Not stated";
  const symbol = item.currency === "INR" ? "₹" : `${item.currency ?? ""} `;
  const range =
    item.compMin && item.compMax
      ? `${amount(item.compMin)}–${amount(item.compMax)}`
      : amount(item.compMin ?? item.compMax ?? "0");
  return `${symbol}${range}${item.compPeriod ? ` / ${item.compPeriod.replace("_", " ")}` : ""}`;
}
export function eligibility(item: OpportunityRecord): string {
  const parts = [
    item.eligYears.length ? `Year ${item.eligYears.join(", ")}` : "Any year",
    [...item.eligDegrees, ...item.eligBranches].join(" ") || "Any degree or branch",
    item.eligGender === "any" ? null : item.eligGender.replaceAll("_", " "),
    item.eligMaxAge ? `Age ≤ ${item.eligMaxAge}` : null,
  ];
  return parts.filter(Boolean).join(" · ");
}
function DateText({ date }: { readonly date: Date | null }) {
  return date ? (
    <time dateTime={date.toISOString()}>
      {date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      })}{" "}
      IST
    </time>
  ) : (
    <>Not stated</>
  );
}
export function OpportunityCard({
  item,
  bookmarked,
  now,
}: {
  readonly item: OpportunityRecord;
  readonly bookmarked: boolean;
  readonly now: Date;
}) {
  return (
    <article className="min-w-0 rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">
            <Link
              className="underline-offset-2 hover:underline"
              href={`/app/opportunities/item/${item.id}`}
            >
              {item.title}
            </Link>
          </h2>
          <p className="text-sm text-text-muted">{item.organiser}</p>
        </div>
        <BookmarkButton id={item.id} saved={bookmarked} />
      </div>
      <p className="mt-2 inline-block rounded-full bg-accent-subtle px-2 py-1 text-xs font-semibold text-accent-text">
        {deadlineLabel(item.deadlineAt, now)}
      </p>
      <p className="mt-3 font-medium">{compensation(item)}</p>
      <p className="text-sm">
        {item.mode ? `${item.mode} · ` : ""}
        {item.locations.join(", ") || "Location not stated"}
      </p>
      <p className="mt-2 truncate text-sm text-text-muted" title={eligibility(item)}>
        {eligibility(item)}
      </p>
      {item.skills.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1" aria-label="Skills">
          {item.skills.map((skill) => (
            <li className="rounded bg-surface-subtle px-2 py-1 text-xs" key={skill}>
              {skill}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

const text = (value: string | number | undefined) => (value === undefined ? "" : String(value));

/** Every opportunity filter in the shared filter pattern; the category comes from the tab. */
function Filters({
  filters,
  categoryPath,
}: {
  readonly filters: OpportunityFilters;
  readonly categoryPath?: string;
}) {
  const select = (
    name: string,
    label: string,
    value: string | undefined,
    options: readonly (readonly [string, string])[],
  ): ListFilterField => ({
    kind: "select",
    name,
    label,
    value: value ?? "",
    emptyValue: "",
    options: [{ value: "", label: "Any" }, ...options.map(([v, l]) => ({ value: v, label: l }))],
  });
  const input = (
    kind: "text" | "number" | "date",
    name: string,
    label: string,
    value: string | number | undefined,
    hint?: string,
  ): ListFilterField => ({ kind, name, label, value: text(value), ...(hint ? { hint } : {}) });
  return (
    <ListFilters
      search={{ param: "keyword", label: "Keyword", value: filters.keyword ?? "" }}
      collapsed
      fields={[
        ...(categoryPath
          ? []
          : [
              select("category", "Category", filters.category, [
                ["hackathon", "Hackathons"],
                ["fellowship", "Fellowships"],
                ["internship", "Internships"],
                ["job", "Jobs"],
                ["other", "Other"],
              ]),
            ]),
        input("number", "year", "Year of study", filters.year),
        input("date", "deadlineFrom", "Deadline from", filters.deadlineFrom),
        input("date", "deadlineTo", "Deadline to", filters.deadlineTo),
        {
          kind: "checkbox",
          name: "closingSoon",
          label: "Closing soon",
          checked: !!filters.closingSoon,
        },
        input("number", "age", "My age", filters.age, "Used for this search only."),
        select("gender", "Gender eligibility", filters.gender, [
          ["any", "Any"],
          ["women_only", "Women only"],
          ["women_and_nonbinary", "Women and nonbinary"],
          ["other", "Other"],
        ]),
        select("paid", "Compensation status", filters.paid, [
          ["paid", "Paid"],
          ["unpaid", "Unpaid"],
        ]),
        input("number", "compMin", "Minimum compensation", filters.compMin),
        input("number", "compMax", "Maximum compensation", filters.compMax),
        input("text", "location", "Location", filters.location),
        select("mode", "Mode", filters.mode, [
          ["remote", "Remote"],
          ["hybrid", "Hybrid"],
          ["onsite", "Onsite"],
        ]),
        input("text", "skills", "Skill", filters.skills),
        input("text", "degree", "Degree", filters.degree),
        input("text", "branch", "Branch", filters.branch),
        input("text", "experience", "Experience level", filters.experience),
        input("text", "organiser", "Organiser", filters.organiser),
        {
          kind: "checkbox",
          name: "matchesProfile",
          label: "Matches my profile",
          checked: !!filters.matchesProfile,
        },
      ]}
    />
  );
}
export function OpportunityList({
  rows,
  total,
  page,
  filters,
  categoryPath,
}: {
  readonly rows: readonly { opportunity: OpportunityRecord; bookmarked: boolean }[];
  readonly total: number;
  readonly page: number;
  readonly filters: OpportunityFilters;
  readonly categoryPath?: string;
}) {
  const now = new Date();
  const path = categoryPath ? `/app/opportunities/${categoryPath}` : "/app/opportunities";
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters))
    if (
      key !== "page" &&
      (key !== "category" || !categoryPath) &&
      value !== undefined &&
      value !== false &&
      value !== ""
    )
      query.set(key, String(value));
  const pageHref = (next: number) =>
    `${path}?${new URLSearchParams([...query, ["page", String(next)]]).toString()}`;
  return (
    <div className="mx-auto w-full max-w-7xl min-w-0 space-y-5 px-4 py-6">
      <header>
        <h1 className="text-2xl font-bold">Opportunities</h1>
        <p className="text-sm text-text-muted">Find listings available to your campus.</p>
      </header>
      <nav aria-label="Opportunity categories" className="flex flex-wrap gap-2">
        <Link className="rounded-full border px-3 py-2 text-sm" href="/app/opportunities">
          All
        </Link>
        {TABS.map(([slug, label]) => (
          <Link
            key={slug}
            aria-current={categoryPath === slug ? "page" : undefined}
            className="rounded-full border px-3 py-2 text-sm aria-[current=page]:bg-primary-solid aria-[current=page]:text-on-primary"
            href={`/app/opportunities/${slug}`}
          >
            {label}
          </Link>
        ))}
        <Link className="rounded-full border px-3 py-2 text-sm" href="/app/opportunities/saved">
          Saved
        </Link>
      </nav>
      <Filters filters={filters} {...(categoryPath ? { categoryPath } : {})} />
      <div className="min-w-0">
        <section className="min-w-0" aria-label="Opportunity results">
          <p className="mb-3 text-sm" role="status">
            {total} opportunities found
          </p>
          {rows.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {rows.map(({ opportunity, bookmarked }) => (
                <OpportunityCard
                  key={opportunity.id}
                  item={opportunity}
                  bookmarked={bookmarked}
                  now={now}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border p-6">No opportunities match these filters.</p>
          )}
          <nav aria-label="Pagination" className="mt-5 flex gap-3">
            {page > 1 && <Link href={pageHref(page - 1)}>Previous</Link>}
            {page * 12 < total && <Link href={pageHref(page + 1)}>Next</Link>}
          </nav>
        </section>
      </div>
    </div>
  );
}
export function OpportunityDetail({
  item,
  campusName,
  bookmarked,
}: {
  readonly item: OpportunityRecord;
  readonly campusName: string | null;
  readonly bookmarked: boolean;
}) {
  const fields: readonly [string, string | number | null | undefined][] = [
    ["Category", item.category],
    ["Subcategory", item.subcategory],
    ["Organiser", item.organiser],
    ["Mode", item.mode],
    ["Locations", item.locations.join(", ")],
    ["Compensation", compensation(item)],
    ["Currency", item.currency],
    ["Compensation period", item.compPeriod],
    ["Years", item.eligYears.join(", ")],
    ["Degrees", item.eligDegrees.join(", ")],
    ["Branches", item.eligBranches.join(", ")],
    ["Minimum age", item.eligMinAge],
    ["Maximum age", item.eligMaxAge],
    ["Gender eligibility", item.eligGender],
    ["Gender note", item.eligGenderNote],
    ["Regions", item.eligRegions.join(", ")],
    ["Experience level", item.experienceLevel],
    ["Skills", item.skills.join(", ")],
    ["Required documents", item.requiredDocuments.join(", ")],
    ["Eligibility notes", item.eligibilityNotes],
    ["Contact", item.contact],
  ];
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-6">
      <Link href="/app/opportunities" className="text-sm underline">
        ← Opportunities
      </Link>
      <header>
        <h1 className="text-2xl font-bold">{item.title}</h1>
        <p className="text-text-muted">{item.organiser}</p>
        <p className="mt-2 text-sm">
          {item.ownerScope === "campus"
            ? `Added by ${campusName ?? "campus"} campus team`
            : "Added by Mirai HQ"}
        </p>
      </header>
      <div className="flex flex-wrap items-center gap-3">
        <SafeExternalLink
          href={item.applyUrl}
          className="rounded-md bg-primary-solid px-4 py-2 text-on-primary"
        >
          Apply
        </SafeExternalLink>
        <BookmarkButton id={item.id} saved={bookmarked} />
      </div>
      <p className="rounded-full bg-accent-subtle px-3 py-2 text-sm">
        {deadlineLabel(item.deadlineAt, new Date())}
      </p>
      <section>
        <h2 className="font-semibold">Description</h2>
        <p className="whitespace-pre-wrap text-sm">{item.descriptionMd}</p>
      </section>
      <dl className="grid gap-3 sm:grid-cols-2">
        {fields.map(([name, value]) => (
          <div className="min-w-0 rounded-md border p-3" key={name}>
            <dt className="text-xs text-text-muted">{name}</dt>
            <dd className="break-words text-sm">
              {value === null || value === undefined || value === "" ? "Not stated" : value}
            </dd>
          </div>
        ))}
        <div>
          <dt>Opens</dt>
          <dd>
            <DateText date={item.opensAt} />
          </dd>
        </div>
        <div>
          <dt>Deadline</dt>
          <dd>
            <DateText date={item.deadlineAt} />
          </dd>
        </div>
        <div>
          <dt>Deadline timezone</dt>
          <dd>{item.deadlineTz}</dd>
        </div>
        <div>
          <dt>Starts</dt>
          <dd>{item.startsOn ?? "Not stated"}</dd>
        </div>
        <div>
          <dt>Ends</dt>
          <dd>{item.endsOn ?? "Not stated"}</dd>
        </div>
        <div>
          <dt>Last checked</dt>
          <dd>
            <DateText date={item.lastCheckedAt} />
          </dd>
        </div>
        <div>
          <dt>Added</dt>
          <dd>
            <DateText date={item.createdAt} />
          </dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>
            <DateText date={item.updatedAt} />
          </dd>
        </div>
      </dl>
      {item.sourceUrl && (
        <p>
          Source: <SafeExternalLink href={item.sourceUrl}>Original listing</SafeExternalLink>
        </p>
      )}
      {item.bannerUrl && (
        <p>
          Banner: <SafeExternalLink href={item.bannerUrl}>Open image</SafeExternalLink>
        </p>
      )}
    </div>
  );
}
