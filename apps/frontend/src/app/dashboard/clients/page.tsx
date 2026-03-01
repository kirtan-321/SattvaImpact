"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Button } from "@repo/ui";
import { Skeleton, SkeletonCardRow, SkeletonTableRow } from "@/components/ui/skeleton";

type ClientType = "Individual" | "Child" | "Couple" | "Family";

interface MockPractitioner {
  name: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  hasPhoto?: boolean;
}

interface MockClient {
  id: string;
  names: { first: string; last: string; initials: string; avatarBg: string; avatarText: string }[];
  badges?: { label: string; color: string }[];
  practitioner: MockPractitioner;
  type: ClientType;
  lastSession: string;
}

const mockClients: MockClient[] = [
  {
    id: "c1",
    names: [{ first: "Eva", last: "Solkvo", initials: "ES", avatarBg: "bg-emerald-100", avatarText: "text-emerald-700" }],
    badges: [{ label: "High Risk", color: "bg-red-100 text-red-700" }],
    practitioner: { name: "Amara Smith", initials: "AS", avatarBg: "bg-blue-100", avatarText: "text-blue-700" },
    type: "Individual",
    lastSession: "September 1st, 2025",
  },
  {
    id: "c2",
    names: [{ first: "Solomon", last: "Konan", initials: "SK", avatarBg: "bg-amber-100", avatarText: "text-amber-700" }],
    practitioner: { name: "Marcus Johnson", initials: "MJ", avatarBg: "bg-amber-700", avatarText: "text-white", hasPhoto: true },
    type: "Child",
    lastSession: "May 4th, 2025",
  },
  {
    id: "c3",
    names: [{ first: "François", last: "Dupont", initials: "FD", avatarBg: "bg-amber-100", avatarText: "text-amber-700" }],
    practitioner: { name: "Ella Watanabe", initials: "EW", avatarBg: "bg-teal-100", avatarText: "text-teal-700" },
    type: "Couple",
    lastSession: "March 1st, 2025",
  },
  {
    id: "c4",
    names: [{ first: "Anna", last: "Müller", initials: "AM", avatarBg: "bg-amber-100", avatarText: "text-amber-700" }],
    practitioner: { name: "Fatima Toure", initials: "FT", avatarBg: "bg-gray-200", avatarText: "text-gray-600" },
    type: "Family",
    lastSession: "April 1st, 2025",
  },
  {
    id: "c5",
    names: [
      { first: "Jane", last: "Doe", initials: "JD", avatarBg: "bg-emerald-100", avatarText: "text-emerald-700" },
      { first: "William", last: "Rogue", initials: "WR", avatarBg: "bg-emerald-600", avatarText: "text-white" },
    ],
    practitioner: { name: "Marcus Johnson", initials: "MJ", avatarBg: "bg-amber-700", avatarText: "text-white", hasPhoto: true },
    type: "Individual",
    lastSession: "April 1st, 2025",
  },
];

const typeIcons: Record<ClientType, React.ReactNode> = {
  Individual: <StarIcon className="h-3.5 w-3.5" />,
  Child: <SmileIcon className="h-3.5 w-3.5" />,
  Couple: <HeartIcon className="h-3.5 w-3.5" />,
  Family: <FamilyIcon className="h-3.5 w-3.5" />,
};

export default function ClientsPage() {
  const [tab, setTab] = useState<"active" | "deactivated">("active");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<ClientType | "">("");
  const [isLoading] = useState(false); // Set true when using API

  const filtered = useMemo(() => {
    let items = tab === "deactivated" ? [] : mockClients;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter((c) =>
        c.names.some((n) => `${n.first} ${n.last}`.toLowerCase().includes(q)) ||
        c.practitioner.name.toLowerCase().includes(q)
      );
    }
    if (typeFilter) items = items.filter((c) => c.type === typeFilter);
    return items;
  }, [tab, search, typeFilter]);

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:mb-7 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100 sm:text-[22px]">
          Clients
        </h1>
        <Button type="button" variant="primary" className="w-full sm:w-auto">
          <SparkleIcon className="h-4 w-4 opacity-80" />
          New Client
          <ChevronDownSmall className="h-3.5 w-3.5 opacity-60" />
        </Button>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex border-b border-gray-200 dark:border-neutral-800 sm:mb-5">
        <button
          type="button"
          onClick={() => setTab("active")}
          className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors sm:flex-none sm:justify-start sm:px-4 ${
            tab === "active"
              ? "border-[var(--primary)] text-[var(--primary)]"
              : "border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          }`}
        >
          <GridIcon className="h-4 w-4" />
          In Treatment
        </button>
        <button
          type="button"
          onClick={() => setTab("deactivated")}
          className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors sm:flex-none sm:justify-start sm:px-4 ${
            tab === "deactivated"
              ? "border-[var(--primary)] text-[var(--primary)]"
              : "border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          }`}
        >
          <GearIcon className="h-4 w-4" />
          Deactivated
        </button>
      </div>

      {/* Search & Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2.5 sm:mb-5">
        <div className="relative min-w-0 flex-1 max-w-xs sm:min-w-[220px]">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-300" />
          <input
            type="search"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-300 transition-colors focus:border-[var(--primary)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)] dark:border-neutral-700 dark:bg-neutral-900 dark:text-gray-200 dark:placeholder:text-gray-600"
          />
        </div>
        <FilterPill label="Client Name" />
        <FilterPill label="Practitioner" />
        <FilterPill
          label={typeFilter || "Type"}
          active={!!typeFilter}
          onClick={() => setTypeFilter(typeFilter ? "" : "Individual")}
        />
      </div>

      {/* Loading skeleton */}
      {isLoading && (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-neutral-800 dark:bg-neutral-950 md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-neutral-800">
                  <th className="px-5 py-3 text-xs font-medium text-gray-400">Client</th>
                  <th className="px-5 py-3 text-xs font-medium text-gray-400">Practitioner</th>
                  <th className="px-5 py-3 text-xs font-medium text-gray-400">Type</th>
                  <th className="px-5 py-3 text-xs font-medium text-gray-400">Last Session</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonTableRow key={i} cols={4} />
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
                  <th className="px-5 py-3 text-xs font-medium tracking-wide text-gray-400 dark:text-gray-500">
                    <SortLabel label="Client" />
                  </th>
                  <th className="px-5 py-3 text-xs font-medium tracking-wide text-gray-400 dark:text-gray-500">
                    <SortLabel label="Practitioner" />
                  </th>
                  <th className="px-5 py-3 text-xs font-medium tracking-wide text-gray-400 dark:text-gray-500">
                    <SortLabel label="Type" />
                  </th>
                  <th className="px-5 py-3 text-xs font-medium tracking-wide text-gray-400 dark:text-gray-500">
                    <SortLabel label="Last Session" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-16 text-center text-gray-400 dark:text-gray-500">
                      {tab === "deactivated"
                        ? "No deactivated clients."
                        : "No clients found."}
                    </td>
                  </tr>
                ) : (
                  filtered.map((client) => (
                    <tr
                      key={client.id}
                      className="group border-b border-gray-50 transition-colors last:border-0 hover:bg-gray-50/60 dark:border-neutral-800/50 dark:hover:bg-neutral-900/50"
                    >
                      <td className="px-5 py-4">
                        <Link
                          href={`/dashboard/clients/${client.id}`}
                          className="flex items-center gap-3"
                        >
                          <div className="flex items-center -space-x-1">
                            {client.names.map((n, i) => (
                              <div
                                key={i}
                                className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold ring-2 ring-white dark:ring-gray-950 ${n.avatarBg} ${n.avatarText}`}
                              >
                                {n.initials}
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900 dark:text-gray-100">
                              {client.names.map((n, i) => (
                                <span key={i}>
                                  {i > 0 && (
                                    <span className="mx-1.5 text-gray-300 dark:text-gray-600">&</span>
                                  )}
                                  {n.first} {n.last}
                                </span>
                              ))}
                            </span>
                            {client.badges?.map((b, i) => (
                              <span
                                key={i}
                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${b.color}`}
                              >
                                {b.label}
                              </span>
                            ))}
                          </div>
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${client.practitioner.avatarBg} ${client.practitioner.avatarText}`}
                          >
                            {client.practitioner.initials}
                          </div>
                          <span className="text-gray-600 dark:text-gray-400">
                            {client.practitioner.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                          <span className="text-gray-300 dark:text-gray-600">{typeIcons[client.type]}</span>
                          {client.type}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                        {client.lastSession}
                      </td>
                    </tr>
                  ))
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
              <p className="text-sm text-gray-400 dark:text-gray-500">
                {tab === "deactivated" ? "No deactivated clients." : "No clients found."}
              </p>
            </div>
          ) : (
            filtered.map((client) => (
              <Link
                key={client.id}
                href={`/dashboard/clients/${client.id}`}
                className="block rounded-xl border border-gray-100 bg-white p-4 transition-all hover:border-gray-200 hover:shadow-[var(--card-shadow-hover)] dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-700"
              >
                <div className="flex items-start gap-3">
                  <div className="flex -space-x-1">
                    {client.names.map((n, i) => (
                      <div
                        key={i}
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold ring-2 ring-white dark:ring-gray-950 ${n.avatarBg} ${n.avatarText}`}
                      >
                        {n.initials}
                      </div>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {client.names.map((n, i) => (
                        <span key={i}>
                          {i > 0 && <span className="mx-1 text-gray-300 dark:text-gray-600">&</span>}
                          {n.first} {n.last}
                        </span>
                      ))}
                    </p>
                    <p className="mt-0.5 text-[13px] text-gray-500 dark:text-gray-400">
                      {client.practitioner.name} · {client.type}
                    </p>
                    <p className="mt-1 text-[12px] text-gray-400 dark:text-gray-500">
                      Last session: {client.lastSession}
                    </p>
                    {client.badges?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {client.badges.map((b, i) => (
                          <span
                            key={i}
                            className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${b.color}`}
                          >
                            {b.label}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function SortLabel({ label }: { label: string }) {
  return (
    <button type="button" className="group/sort inline-flex items-center gap-1 hover:text-gray-600 dark:hover:text-gray-300">
      {label}
      <svg className="h-3 w-3 opacity-40 group-hover/sort:opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4M16 15l-4 4-4-4" />
      </svg>
    </button>
  );
}

function FilterPill({ label, active, onClick }: { label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
        active
          ? "border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]"
          : "border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-gray-400 dark:hover:border-gray-600"
      }`}
    >
      {label}
      <ChevronDownSmall className="h-3.5 w-3.5 opacity-50" />
    </button>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  );
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  );
}

function ChevronDownSmall({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function GridIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
  );
}

function GearIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

function SmileIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
    </svg>
  );
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
    </svg>
  );
}

function FamilyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
    </svg>
  );
}
