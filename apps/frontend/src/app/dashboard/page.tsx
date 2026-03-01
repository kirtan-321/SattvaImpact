"use client";

import Link from "next/link";
import useSWR from "swr";
import { useWorkspace } from "@/contexts/workspace-context";
import { useAuth } from "@/contexts/auth-context";
import { fetcher } from "@/lib/fetcher";
import type { ClientDto } from "@/lib/api";
import type { InvitationRow } from "@/lib/api";
import type { WorkspaceMemberRow } from "@/lib/api";
import { Skeleton, SkeletonCardRow, SkeletonStatCard } from "@/components/ui/skeleton";

const recentClients = [
  { id: "c1", name: "Eva Solkvo", initials: "ES", bg: "bg-emerald-100", text: "text-emerald-700", type: "Individual", lastSession: "Sep 1, 2025" },
  { id: "c5", name: "Jane Doe & William Rogue", initials: "JD", bg: "bg-emerald-100", text: "text-emerald-700", type: "Couple", lastSession: "Apr 1, 2025" },
  { id: "c2", name: "Solomon Konan", initials: "SK", bg: "bg-amber-100", text: "text-amber-700", type: "Child", lastSession: "May 4, 2025" },
];

const upcomingSessions = [
  { id: "s1", client: "Eva Solkvo", title: "Follow-Up Session", date: "Today, 2:00 PM", duration: "50 min" },
  { id: "s2", client: "Jane Doe", title: "Couples Therapy", date: "Tomorrow, 10:00 AM", duration: "60 min" },
  { id: "s3", client: "Solomon Konan", title: "Play Therapy", date: "Feb 27, 11:30 AM", duration: "45 min" },
];

function countPendingInvitations(invitations: InvitationRow[]): number {
  const now = new Date();
  return invitations.filter(
    (inv) => !inv.acceptedAt && new Date(inv.expiresAt) > now
  ).length;
}

export default function DashboardPage() {
  const { activeWorkspace } = useWorkspace();
  const { user } = useAuth();

  const { data: clients = [], isLoading: clientsLoading } = useSWR<ClientDto[]>("/clients", fetcher);
  const { data: invitations = [], isLoading: invitationsLoading } = useSWR<InvitationRow[]>("/invitations", fetcher);
  const { data: members = [], isLoading: membersLoading } = useSWR<WorkspaceMemberRow[]>("/workspace-members", fetcher);

  const statsLoading = clientsLoading || invitationsLoading || membersLoading;
  const activeClientsCount = clients.length;
  const pendingInvitationsCount = countPendingInvitations(invitations);
  const teamMembersCount = members.length;
  const sessionsThisWeek = 0; // No sessions API yet

  const quickStats = [
    { label: "Active Clients", value: String(activeClientsCount), icon: ClientsIcon, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
    { label: "Sessions This Week", value: String(sessionsThisWeek), icon: CalendarIcon, color: "text-gray-600 dark:text-gray-400", bg: "bg-gray-50 dark:bg-neutral-900/50" },
    { label: "Pending Invitations", value: String(pendingInvitationsCount), icon: MailIcon, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20" },
    { label: "Team Members", value: String(teamMembersCount), icon: TeamIcon, color: "text-violet-500", bg: "bg-violet-50 dark:bg-violet-900/20" },
  ];

  const greeting = getGreeting();
  const firstName = user?.firstName ?? "there";

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100 sm:text-[22px]">
          {greeting}, {firstName}
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Here&apos;s what&apos;s happening at {activeWorkspace?.name ?? "your workspace"} today.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:mb-8 sm:gap-4 lg:grid-cols-4">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonStatCard key={i} />)
          : quickStats.map((stat) => (
              <div
                key={stat.label}
                className={`rounded-xl border border-gray-100 p-4 dark:border-neutral-800 sm:p-5 ${stat.bg}`}
              >
                <div className="flex items-center justify-between">
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <p className="mt-3 text-xl font-semibold text-gray-900 dark:text-gray-100 sm:text-2xl">{stat.value}</p>
                <p className="mt-0.5 text-[13px] text-gray-400">{stat.label}</p>
              </div>
            ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Recent Clients */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Recent Clients</h2>
            <Link href="/dashboard/clients" className="text-[13px] font-medium text-[var(--primary)] hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-2">
            {statsLoading
              ? Array.from({ length: 3 }).map((_, i) => <SkeletonCardRow key={i} />)
              : recentClients.map((client) => (
                  <Link
                    key={client.id}
                    href={`/dashboard/clients/${client.id}`}
                    className="group flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 transition-all hover:border-gray-200 hover:shadow-[var(--card-shadow-hover)] dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-700"
                  >
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${client.bg} ${client.text}`}>
                      {client.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">{client.name}</p>
                      <p className="text-[13px] text-gray-400">{client.type}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[13px] text-gray-400">{client.lastSession}</p>
                    </div>
                  </Link>
                ))}
          </div>
        </div>

        {/* Upcoming Sessions */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Upcoming Sessions</h2>
            <span className="text-[13px] text-gray-400">Next 7 days</span>
          </div>
          <div className="space-y-2">
            {statsLoading
              ? Array.from({ length: 3 }).map((_, i) => <SkeletonCardRow key={i} />)
              : upcomingSessions.map((session) => (
                  <div
                    key={session.id}
                    className="group flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-4 transition-all hover:border-gray-200 hover:shadow-[var(--card-shadow-hover)] dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-700"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 dark:bg-neutral-800">
                      <CalendarIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">{session.title}</p>
                      <p className="text-[13px] text-gray-400">{session.client}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[13px] font-medium text-gray-700 dark:text-gray-300">{session.date}</p>
                      <p className="text-[12px] text-gray-400">{session.duration}</p>
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function ClientsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  );
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  );
}

function TeamIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
    </svg>
  );
}
