"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";

import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/**
 * Radix Tabs (WAI-ARIA tabs pattern): Tab moves into the tab list and then to the panel; arrow keys
 * move between tabs; Home/End jump. The selected tab is marked by weight and an underline, not
 * colour alone.
 */
export const Tabs = TabsPrimitive.Root;

export function TabsList({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.List> & { "aria-label": string }) {
  return (
    <TabsPrimitive.List
      className={cn(
        "inline-flex max-w-full gap-1 overflow-x-auto rounded-card border border-border-subtle bg-surface-sunken p-1",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "rounded-control px-3 py-1.5 text-sm font-medium whitespace-nowrap text-text-muted hover:text-foreground",
        "data-[state=active]:bg-surface-raised data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-raised",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content className={cn("pt-4", className)} {...props} />;
}
