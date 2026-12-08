"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";

import { joinClub, leaveClub } from "@/lib/club-actions";

export interface ClubMembershipButtonProps {
  readonly clubId: string;
  readonly isMember: boolean;
}

/** Shows the new membership at once (optimistic); rolls back with a message on failure. */
export function ClubMembershipButton({ clubId, isMember }: ClubMembershipButtonProps) {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(isMember);
  const [member, setMember] = useOptimistic(confirmed);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function toggle() {
    if (pending) return;
    const next = !member;
    setError("");
    startTransition(async () => {
      setMember(next);
      const res = next ? await joinClub({ clubId }) : await leaveClub({ clubId });
      if (!res.ok) {
        setError(res.message ?? "Could not update club membership.");
        return;
      }
      setConfirmed(next);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        aria-busy={pending}
        onClick={toggle}
        className={
          member
            ? "min-h-11 rounded-control border border-border-strong px-3 py-1.5 text-sm font-medium hover:bg-surface-sunken sm:min-h-0"
            : "min-h-11 rounded-control bg-primary-solid px-3 py-1.5 text-sm font-medium text-on-primary hover:bg-primary-solid-hover sm:min-h-0"
        }
      >
        {member ? "Leave club" : "Join club"}
      </button>
      {error ? (
        <p className="text-xs text-danger-fg" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
