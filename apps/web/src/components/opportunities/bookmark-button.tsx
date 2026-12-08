"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";

import { setOpportunityBookmark } from "@/lib/student-opportunity-actions";

/** Flips at once (optimistic); rolls back with a message if the server refuses. */
export function BookmarkButton({ id, saved }: { readonly id: string; readonly saved: boolean }) {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(saved);
  const [active, setActive] = useOptimistic(confirmed);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  function toggle() {
    if (pending) return;
    const next = !active;
    setError("");
    startTransition(async () => {
      setActive(next);
      try {
        await setOpportunityBookmark(id, next);
        setConfirmed(next);
        router.refresh();
      } catch {
        setError("Could not update saved opportunities. Try again.");
      }
    });
  }
  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        aria-pressed={active}
        aria-busy={pending}
        onClick={toggle}
        className="min-h-11 rounded-md border px-3 py-2 text-sm font-medium sm:min-h-0"
      >
        {active ? "Saved" : "Save"}
      </button>
      {error ? (
        <span role="alert" className="text-sm text-danger-fg">
          {error}
        </span>
      ) : null}
    </span>
  );
}
