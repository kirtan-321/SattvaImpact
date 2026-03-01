"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@repo/ui";

interface SessionItem {
  id: string;
  category: string;
  title: string;
  date: string;
  duration: string;
  meta: string;
  status: "Saved" | "Pending";
  isLink?: boolean;
}

const mockSessions: SessionItem[] = [
  {
    id: "s1",
    category: "INTAKE",
    title: "Intake Session With The Couple",
    date: "September 3rd, 2025",
    duration: "8 Minutes",
    meta: "Uploaded few seconds ago",
    status: "Saved",
    isLink: true,
  },
  {
    id: "s2",
    category: "INTAKE",
    title: "Intake Session",
    date: "September 3rd, 2025",
    duration: "8 Minutes",
    meta: "Uploaded few seconds ago",
    status: "Saved",
  },
  {
    id: "s3",
    category: "FOLLOW UP",
    title: "Follow-Up Call With Jane",
    date: "September 5th, 2025",
    duration: "15 Minutes",
    meta: "Scheduled for later today",
    status: "Pending",
  },
];

export default function ClientDetailPage() {
  const [tab, setTab] = useState<"sessions" | "plans">("sessions");

  return (
    <div>
      {/* Client Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex items-center -space-x-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700 ring-3 ring-white dark:ring-gray-950">
                JD
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white ring-3 ring-white dark:ring-gray-950">
                WR
              </div>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">
              Jane Doe
              <span className="mx-2 text-gray-300 dark:text-gray-600">&</span>
              William Rogue
            </h1>
          </div>
          <div className="mt-2 ml-[108px] flex items-center gap-1.5 text-sm text-gray-400">
            <HeartIcon className="h-3.5 w-3.5" />
            Couple
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
            aria-label="More options"
          >
            <MoreVertIcon className="h-5 w-5" />
          </button>
          <Button type="button" variant="primary">
            <PenIcon className="h-4 w-4" />
            New Session
          </Button>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="flex gap-8">
        {/* Left column - Client Details */}
        <div className="w-[320px] shrink-0 space-y-6">
          <section>
            <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">Client Details</h2>
            <div className="space-y-5 rounded-xl border border-gray-100 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
              <div>
                <p className="mb-2 text-xs font-medium text-gray-400">Assigned Therapist</p>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-700 text-xs font-semibold text-white">
                    MJ
                  </div>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200">Marcus Johnson</span>
                </div>
              </div>
              <div>
                <p className="mb-1 text-xs font-medium text-gray-400">Client Type</p>
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">Couple</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">Members</h2>
            <div className="space-y-4 rounded-xl border border-gray-100 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
              <div>
                <p className="mb-2.5 text-xs font-medium text-gray-400">Member 1</p>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-semibold text-emerald-700">
                    JD
                  </div>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200">Jane Doe</span>
                  <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500 dark:bg-neutral-800 dark:text-gray-400">
                    Primary Contact
                  </span>
                </div>
              </div>
              <div className="border-t border-gray-50 pt-4 dark:border-neutral-800">
                <p className="mb-2.5 text-xs font-medium text-gray-400">Member 2</p>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-semibold text-white">
                    WR
                  </div>
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200">William Rogue</span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">Other Client Factors</h2>
            <div className="rounded-xl border border-gray-100 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
              <p className="text-center text-sm text-gray-400">No additional factors noted.</p>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">Primary Diagnosis</h2>
            <div className="rounded-xl border border-gray-100 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
              <div className="flex items-center gap-3">
                <span className="rounded-md bg-gray-900 px-2 py-1 text-[11px] font-bold text-white dark:bg-neutral-100 dark:text-gray-900">
                  F20.0
                </span>
                <span className="text-sm text-gray-700 dark:text-gray-300">Paranoid schizophrenia</span>
              </div>
            </div>
          </section>
        </div>

        {/* Right column - Sessions / Treatment Plans */}
        <div className="flex-1 min-w-0">
          {/* Tabs */}
          <div className="mb-5 flex border-b border-gray-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => setTab("sessions")}
              className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                tab === "sessions"
                  ? "border-[var(--primary)] text-[var(--primary)]"
                  : "border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              }`}
            >
              <CalendarIcon className="h-4 w-4" />
              Sessions
            </button>
            <button
              type="button"
              onClick={() => setTab("plans")}
              className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                tab === "plans"
                  ? "border-[var(--primary)] text-[var(--primary)]"
                  : "border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              }`}
            >
              <DocumentIcon className="h-4 w-4" />
              Treatment Plans
            </button>
          </div>

          {tab === "sessions" ? (
            <div className="space-y-4">
              {mockSessions.map((session) => (
                <div
                  key={session.id}
                  className="group rounded-xl border border-gray-100 bg-white p-5 transition-all hover:border-gray-200 hover:shadow-[var(--card-shadow-hover)] dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-700"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-gray-400">
                        {session.category}
                      </p>
                      {session.isLink ? (
                        <Link
                          href="#"
                          className="text-[15px] font-medium text-gray-900 underline decoration-gray-300 underline-offset-2 transition-colors hover:decoration-[var(--primary)] dark:text-gray-100 dark:decoration-gray-600"
                        >
                          {session.title}
                        </Link>
                      ) : (
                        <h3 className="text-[15px] font-medium text-gray-900 dark:text-gray-100">
                          {session.title}
                        </h3>
                      )}
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-gray-400">
                        <span className="flex items-center gap-1.5">
                          <CalendarSmIcon className="h-3.5 w-3.5" />
                          {session.date}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <ClockIcon className="h-3.5 w-3.5" />
                          {session.duration}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="text-gray-300">•</span>
                          {session.meta}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          session.status === "Saved"
                            ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                            : "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                        }`}
                      >
                        {session.status}
                      </span>
                      <button
                        type="button"
                        className="rounded-lg p-1.5 text-gray-300 opacity-0 transition-all group-hover:opacity-100 hover:bg-gray-100 hover:text-gray-500 dark:hover:bg-gray-800"
                        aria-label="More"
                      >
                        <MoreVertIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/30 py-16 dark:border-neutral-800 dark:bg-neutral-900/20">
              <DocumentIcon className="mb-3 h-8 w-8 text-gray-300 dark:text-gray-600" />
              <p className="text-sm text-gray-400 dark:text-gray-500">No treatment plans yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PenIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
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

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  );
}

function CalendarSmIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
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
