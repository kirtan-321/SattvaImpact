"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { invitations, type InvitationRow } from "@/lib/api";
import { fetcher } from "@/lib/fetcher";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@repo/ui";
import { Skeleton, SkeletonCardRow, SkeletonTableRow } from "@/components/ui/skeleton";

type InvitationStatus = "pending" | "accepted" | "expired";

function getStatus(inv: InvitationRow): InvitationStatus {
  if (inv.acceptedAt) return "accepted";
  if (new Date(inv.expiresAt) < new Date()) return "expired";
  return "pending";
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function initialsFromEmail(email: string): string {
  const part = email.split("@")[0] ?? "";
  if (part.length >= 2) return part.slice(0, 2).toUpperCase();
  return (part[0] ?? "?").toUpperCase();
}

const avatarColors = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-gray-100 text-gray-600",
];

function getAvatarStyle(email: string): string {
  const i = email.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return avatarColors[Math.abs(i) % avatarColors.length] ?? avatarColors[0];
}

const statusConfig: Record<InvitationStatus, { label: string; dotColor: string; textColor: string; bgColor: string }> = {
  pending: {
    label: "Pending",
    dotColor: "bg-amber-400",
    textColor: "text-amber-600",
    bgColor: "bg-amber-50 dark:bg-amber-900/20",
  },
  accepted: {
    label: "Accepted",
    dotColor: "bg-emerald-400",
    textColor: "text-emerald-600",
    bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
  },
  expired: {
    label: "Expired",
    dotColor: "bg-gray-300",
    textColor: "text-gray-500",
    bgColor: "bg-gray-50 dark:bg-neutral-800",
  },
};

export default function InvitationsPage() {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"all" | "pending" | "accepted" | "expired">("all");

  const { data: list = [], isLoading, mutate } = useSWR<InvitationRow[]>("/invitations", fetcher);

  const withStatus = list.map((inv) => ({ ...inv, status: getStatus(inv) }));
  const filtered = withStatus.filter((inv) => {
    if (tab !== "all" && inv.status !== tab) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      inv.email.toLowerCase().includes(q) ||
      (inv.role?.name?.toLowerCase().includes(q) ?? false)
    );
  });

  const counts = {
    all: withStatus.length,
    pending: withStatus.filter((i) => i.status === "pending").length,
    accepted: withStatus.filter((i) => i.status === "accepted").length,
    expired: withStatus.filter((i) => i.status === "expired").length,
  };

  const handleRevoke = async (id: string) => {
    try {
      await invitations.revoke(id);
      await mutate();
    } catch {
      // error toast handled by api
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:mb-7 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100 sm:text-[22px]">
            Invitations
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Invite team members and manage pending invites
          </p>
        </div>
        <Link href="/settings/users" className="btn-primary w-full sm:w-auto">
          <PlusIcon className="h-4 w-4" />
          Invite Member
        </Link>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:mb-6 sm:grid-cols-3">
        <StatCard label="Pending" count={counts.pending} color="text-amber-500" bgColor="bg-amber-50 dark:bg-amber-900/20" />
        <StatCard label="Accepted" count={counts.accepted} color="text-emerald-500" bgColor="bg-emerald-50 dark:bg-emerald-900/20" />
        <StatCard label="Expired" count={counts.expired} color="text-gray-400" bgColor="bg-gray-50 dark:bg-neutral-800" />
      </div>

      <div className="mb-4 flex flex-wrap border-b border-gray-200 dark:border-neutral-800 sm:mb-5">
        {(["all", "pending", "accepted", "expired"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium capitalize transition-colors sm:flex-none sm:justify-start sm:px-4 ${
              tab === t
                ? "border-[var(--primary)] text-[var(--primary)]"
                : "border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            }`}
          >
            {t === "all" ? "All" : t}
            <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
              tab === t ? "bg-[var(--primary-light)] text-[var(--primary)]" : "bg-gray-100 text-gray-400 dark:bg-neutral-800"
            }`}>
              {counts[t]}
            </span>
          </button>
        ))}
      </div>

      <div className="mb-4 sm:mb-5">
        <div className="relative max-w-sm">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-300" />
          <input
            type="search"
            placeholder="Search by email or role…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-300 transition-colors focus:border-[var(--primary)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)] dark:border-neutral-700 dark:bg-neutral-900 dark:text-gray-200"
          />
        </div>
      </div>

      {/* Loading: skeleton table (md+) and skeleton cards (mobile) */}
      {isLoading && (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-neutral-800 dark:bg-neutral-950 md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-neutral-800">
                  <th className="px-5 py-3 text-xs font-medium text-gray-400">Email</th>
                  <th className="px-5 py-3 text-xs font-medium text-gray-400">Role</th>
                  <th className="px-5 py-3 text-xs font-medium text-gray-400">Sent</th>
                  <th className="px-5 py-3 text-xs font-medium text-gray-400">Status</th>
                  <th className="w-12 px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonTableRow key={i} cols={5} />
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-2 md:hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCardRow key={i} />
            ))}
          </div>
        </>
      )}

      {/* Desktop: Table (md and up) */}
      {!isLoading && (
        <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-neutral-800 dark:bg-neutral-950 md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-neutral-800">
                  <th className="px-5 py-3 text-xs font-medium tracking-wide text-gray-400 dark:text-gray-500">Email</th>
                  <th className="px-5 py-3 text-xs font-medium tracking-wide text-gray-400 dark:text-gray-500">Role</th>
                  <th className="px-5 py-3 text-xs font-medium tracking-wide text-gray-400 dark:text-gray-500">Sent</th>
                  <th className="px-5 py-3 text-xs font-medium tracking-wide text-gray-400 dark:text-gray-500">Status</th>
                  <th className="w-12 px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center">
                      <MailIcon className="mx-auto mb-3 h-8 w-8 text-gray-200 dark:text-gray-700" />
                      <p className="text-sm text-gray-400">No invitations found.</p>
                      <Link href="/settings/users" className="mt-2 inline-block text-sm font-medium text-[var(--primary)] hover:underline">
                        Invite someone
                      </Link>
                    </td>
                  </tr>
                ) : (
                  filtered.map((inv) => {
                    const sc = statusConfig[inv.status];
                    const avatarStyle = getAvatarStyle(inv.email);
                    return (
                      <tr
                        key={inv.id}
                        className="group border-b border-gray-50 transition-colors last:border-0 hover:bg-gray-50/60 dark:border-neutral-800/50 dark:hover:bg-neutral-900/50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${avatarStyle}`}
                            >
                              {initialsFromEmail(inv.email)}
                            </div>
                            <p className="truncate font-medium text-gray-900 dark:text-gray-100">{inv.email}</p>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-gray-400">
                            {inv.role?.name ?? "—"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                          {formatDate(inv.createdAt)}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${sc.bgColor} ${sc.textColor}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${sc.dotColor}`} />
                            {sc.label}
                            {inv.status === "accepted" && inv.acceptedAt && (
                              <span className="text-gray-400 dark:text-gray-500"> · {formatDate(inv.acceptedAt)}</span>
                            )}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          {inv.status === "pending" && (
                            <Dropdown>
                              <DropdownTrigger className="rounded-lg p-1.5 text-gray-300 opacity-0 transition-all group-hover:opacity-100 hover:bg-gray-100 hover:text-gray-500 dark:hover:bg-gray-800">
                                <MoreVertIcon className="h-4 w-4" />
                              </DropdownTrigger>
                              <DropdownContent align="right">
                                <DropdownItem onClick={() => handleRevoke(inv.id)} className="text-red-600 dark:text-red-400">
                                  Revoke
                                </DropdownItem>
                              </DropdownContent>
                            </Dropdown>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mobile / Tablet: Card list */}
      {!isLoading && (
        <div className="space-y-2 md:hidden">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white px-5 py-16 text-center dark:border-neutral-800 dark:bg-neutral-950">
              <MailIcon className="mx-auto mb-3 h-8 w-8 text-gray-200 dark:text-gray-700" />
              <p className="text-sm text-gray-400">No invitations found.</p>
              <Link href="/settings/users" className="mt-2 inline-block text-sm font-medium text-[var(--primary)] hover:underline">
                Invite someone
              </Link>
            </div>
          ) : (
            filtered.map((inv) => {
              const sc = statusConfig[inv.status];
              const avatarStyle = getAvatarStyle(inv.email);
              return (
                <div
                  key={inv.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${avatarStyle}`}
                    >
                      {initialsFromEmail(inv.email)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-gray-900 dark:text-gray-100">{inv.email}</p>
                      <p className="text-[13px] text-gray-500 dark:text-gray-400">
                        {inv.role?.name ?? "—"} · Sent {formatDate(inv.createdAt)}
                      </p>
                      <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${sc.bgColor} ${sc.textColor}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${sc.dotColor}`} />
                        {sc.label}
                      </span>
                    </div>
                  </div>
                  {inv.status === "pending" && (
                    <Dropdown>
                      <DropdownTrigger className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800">
                        <MoreVertIcon className="h-4 w-4" />
                      </DropdownTrigger>
                      <DropdownContent align="right">
                        <DropdownItem onClick={() => handleRevoke(inv.id)} className="text-red-600 dark:text-red-400">
                          Revoke
                        </DropdownItem>
                      </DropdownContent>
                    </Dropdown>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, count, color, bgColor }: { label: string; count: number; color: string; bgColor: string }) {
  return (
    <div className={`rounded-xl border border-gray-100 p-4 dark:border-neutral-800 ${bgColor}`}>
      <p className="text-xs font-medium text-gray-400">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${color}`}>{count}</p>
    </div>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  );
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  );
}

function MoreVertIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
    </svg>
  );
}
