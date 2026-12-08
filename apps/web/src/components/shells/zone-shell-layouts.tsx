"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

import { ADMIN_NAV } from "./nav-config";

import type { ReactNode } from "react";

import {
  HqCampusSelector,
  type HqCampusSelectorOption,
} from "@/components/shells/hq-campus-selector";
import { AdminShell, HqShell, MemberShell } from "@/components/shells/shells";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BellIcon } from "@/components/ui/icons";
import { logoutAction } from "@/lib/auth-actions";

/** "Asha Verma" → "AV"; falls back to the email when there is no name. */
function initials(name: string, email: string): string {
  const words = (name.trim() || email).split(/[\s@.]+/).filter(Boolean);
  const first = words[0]?.[0] ?? "?";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/**
 * One compact account button (initials, plus the name from tablet width) that opens a menu with the
 * name and email, Settings where the zone has it, and Sign out. Keeps the header to one row on phones.
 */
function AccountMenu({
  name,
  email,
  settingsHref,
}: {
  name: string;
  email: string;
  settingsHref?: string;
}) {
  const logout = useRef<HTMLFormElement>(null);
  const shown = name.trim() || email;
  return (
    <>
      <form ref={logout} action={logoutAction} hidden />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Account menu for ${shown}`}
            className="flex min-h-11 items-center gap-2 rounded-control px-1.5 text-sm text-text-muted hover:bg-surface-sunken hover:text-foreground"
          >
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-solid text-xs font-semibold text-on-primary"
            >
              {initials(name, email)}
            </span>
            <span className="hidden max-w-40 truncate sm:inline">{shown}</span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="max-w-72">
          <DropdownMenuLabel>
            <span className="block truncate text-sm text-foreground">{shown}</span>
            <span className="block truncate font-normal">{email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {settingsHref ? (
            <DropdownMenuItem asChild className="min-h-11 sm:min-h-0">
              <Link href={settingsHref}>Settings</Link>
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            className="min-h-11 sm:min-h-0"
            onSelect={() => logout.current?.requestSubmit()}
          >
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

export function MemberShellLayout({
  viewerName,
  viewerEmail,
  unreadNotifications = 0,
  children,
}: {
  viewerName: string;
  viewerEmail: string;
  unreadNotifications?: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  return (
    <MemberShell
      pathname={pathname}
      account={
        <div className="flex items-center gap-1">
          <Link
            href="/app/notifications"
            aria-label={`Notifications ${unreadNotifications} unread`}
            className="relative flex size-11 items-center justify-center rounded-control text-text-muted hover:bg-surface-sunken hover:text-foreground"
          >
            <BellIcon className="size-5" />
            {unreadNotifications > 0 ? (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1 min-w-4 rounded-full bg-danger-solid px-1 text-center text-[10px] leading-4 font-semibold text-on-danger tabular-nums"
              >
                {unreadNotifications > 99 ? "99+" : unreadNotifications}
              </span>
            ) : null}
          </Link>
          <AccountMenu name={viewerName} email={viewerEmail} settingsHref="/app/me/settings" />
        </div>
      }
    >
      {children}
    </MemberShell>
  );
}

export function AdminShellLayout({
  viewerName,
  viewerEmail,
  campusName,
  children,
}: {
  viewerName: string;
  viewerEmail: string;
  campusName: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  return (
    <AdminShell
      nav={ADMIN_NAV}
      pathname={pathname}
      campusName={campusName}
      account={<AccountMenu name={viewerName} email={viewerEmail} />}
    >
      {children}
    </AdminShell>
  );
}

export function HqShellLayout({
  viewerName,
  viewerEmail,
  campusOptions,
  selectedCampusId,
  children,
}: {
  viewerEmail: string;
  viewerName: string;
  campusOptions: readonly HqCampusSelectorOption[];
  selectedCampusId: string | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  return (
    <HqShell
      pathname={pathname}
      campusSelector={<HqCampusSelector options={campusOptions} selectedId={selectedCampusId} />}
      account={<AccountMenu name={viewerName} email={viewerEmail} />}
    >
      {children}
    </HqShell>
  );
}
