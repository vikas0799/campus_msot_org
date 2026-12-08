"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "./button";
import { Checkbox, Input, Select } from "./fields";
import { FilterBar, FilterDrawer, type AppliedFilter } from "./filters";

/**
 * List filters in the shared filter pattern (plan.md §15.2, as on the Students pages): a search box
 * and the sort order always visible, the rest in a collapsible panel (a bottom sheet on phones) with
 * removable chips and "Clear all". Every change updates the URL, which the server page reads, so
 * results stay shareable links.
 */

type Option = { readonly value: string; readonly label: string };

export type ListFilterField =
  | {
      readonly kind: "select";
      readonly name: string;
      readonly label: string;
      readonly value: string;
      /** The value meaning "no filter"; it is left out of the URL and gets no chip. */
      readonly emptyValue: string;
      readonly options: readonly Option[];
      /** Other params to drop when this one changes (e.g. batch when the campus changes). */
      readonly resets?: readonly string[];
    }
  | {
      readonly kind: "text" | "number" | "date";
      readonly name: string;
      readonly label: string;
      readonly value: string;
      readonly placeholder?: string;
      readonly hint?: string;
      readonly min?: number;
      readonly max?: number;
      readonly maxLength?: number;
    }
  | {
      readonly kind: "checkbox";
      readonly name: string;
      readonly label: string;
      readonly checked: boolean;
    };

export interface ListFiltersProps {
  readonly search: {
    readonly param: string;
    readonly label: string;
    readonly value: string;
    readonly placeholder?: string;
  };
  /** Optional sort order, shown next to the search box. */
  readonly sort?: {
    readonly param: string;
    readonly label: string;
    readonly value: string;
    readonly options: readonly Option[];
  };
  readonly fields: readonly ListFilterField[];
  /** Kept when clearing, besides the sort order (e.g. an admin's own campus, "my products"). */
  readonly keepOnClear?: readonly string[];
  /** Start with the panel collapsed; the applied-filter chips still show. */
  readonly collapsed?: boolean;
}

type Patch = Readonly<Record<string, string | null>>;

export function ListFilters({
  search,
  sort,
  fields,
  keepOnClear = [],
  collapsed = false,
}: ListFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchDraft, setSearchDraft] = useState(search.value);

  const go = (params: URLSearchParams) => {
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  };

  const navigate = (patch: Patch, resets: readonly string[] = []) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    for (const key of resets) params.delete(key);
    params.delete("page");
    go(params);
  };

  const clearAll = () => {
    const params = new URLSearchParams();
    for (const key of [...(sort ? [sort.param] : []), ...keepOnClear]) {
      const value = searchParams.get(key);
      if (value) params.set(key, value);
    }
    setSearchDraft("");
    go(params);
  };

  const applied: AppliedFilter[] = [];
  if (search.value) {
    applied.push({
      key: search.param,
      label: `${search.label}: ${search.value}`,
      onRemove: () => {
        setSearchDraft("");
        navigate({ [search.param]: null });
      },
    });
  }
  for (const field of fields) {
    if (field.kind === "select" && field.value !== field.emptyValue) {
      const option = field.options.find((o) => o.value === field.value);
      applied.push({
        key: field.name,
        label: `${field.label}: ${option?.label ?? field.value}`,
        onRemove: () => navigate({ [field.name]: null }, field.resets),
      });
    } else if (
      (field.kind === "text" || field.kind === "number" || field.kind === "date") &&
      field.value
    ) {
      applied.push({
        key: field.name,
        label: `${field.label}: ${field.value}`,
        onRemove: () => navigate({ [field.name]: null }),
      });
    } else if (field.kind === "checkbox" && field.checked) {
      applied.push({
        key: field.name,
        label: field.label,
        onRemove: () => navigate({ [field.name]: null }),
      });
    }
  }

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate({ [search.param]: searchDraft.trim() || null });
  };

  const controls = (prefix: string) =>
    fields.map((field) => {
      const id = `${prefix}${field.name}`;
      if (field.kind === "select")
        return (
          <Select
            key={field.name}
            id={id}
            label={field.label}
            value={field.value}
            onChange={(e) =>
              navigate(
                { [field.name]: e.target.value === field.emptyValue ? null : e.target.value },
                field.resets,
              )
            }
            options={field.options.map((o) => ({ value: o.value, label: o.label }))}
          />
        );
      if (field.kind === "checkbox")
        return (
          <Checkbox
            key={field.name}
            id={id}
            label={field.label}
            checked={field.checked}
            onChange={(e) => navigate({ [field.name]: e.target.checked ? "true" : null })}
            className="sm:self-end"
          />
        );
      // Keyed by the URL value, so a cleared filter also clears what was typed.
      return (
        <DraftInput
          key={`${field.name}:${field.value}`}
          id={id}
          field={field}
          onCommit={navigate}
        />
      );
    });

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <form
          role="search"
          onSubmit={submitSearch}
          className="flex min-w-0 flex-1 items-end gap-2 sm:max-w-md"
        >
          <Input
            id={`list-${search.param}`}
            label={search.label}
            placeholder={search.placeholder}
            maxLength={100}
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            className="min-w-0 flex-1"
          />
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        {sort ? (
          <Select
            id={`list-${sort.param}`}
            label={sort.label}
            value={sort.value}
            onChange={(e) => navigate({ [sort.param]: e.target.value })}
            options={sort.options.map((o) => ({ value: o.value, label: o.label }))}
          />
        ) : null}
      </div>
      <FilterBar applied={applied} onClearAll={clearAll} defaultOpen={!collapsed}>
        {controls("bar-")}
      </FilterBar>
      <FilterDrawer applied={applied} onClearAll={clearAll}>
        {controls("drawer-")}
      </FilterDrawer>
    </div>
  );
}

/** A text or number filter that applies on Enter or when focus leaves it. */
function DraftInput({
  id,
  field,
  onCommit,
}: {
  readonly id: string;
  readonly field: Extract<ListFilterField, { kind: "text" | "number" | "date" }>;
  readonly onCommit: (patch: Patch) => void;
}) {
  const [draft, setDraft] = useState(field.value);
  const commit = () => {
    const next = draft.trim();
    if (next !== field.value) onCommit({ [field.name]: next || null });
  };
  return (
    <Input
      id={id}
      label={field.label}
      type={field.kind}
      inputMode={field.kind === "number" ? "numeric" : undefined}
      placeholder={field.placeholder}
      hint={field.hint}
      min={field.min}
      max={field.max}
      maxLength={field.maxLength}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
        }
      }}
    />
  );
}
