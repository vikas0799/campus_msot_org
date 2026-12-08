"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function StudentDirectoryError({
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  return (
    <ErrorState
      title="Could not load student directory"
      description="Students didn't load. Try again in a moment."
      onRetry={reset}
    />
  );
}
