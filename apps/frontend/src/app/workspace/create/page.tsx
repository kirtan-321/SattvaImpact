"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { useWorkspace } from "@/contexts/workspace-context";
import { Button } from "@repo/ui";
import { workspaces } from "@/lib/api";
import { getPendingInvitationToken } from "@/lib/invitation-storage";

export default function CreateWorkspacePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { refresh } = useWorkspace();
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (authLoading || !user) return;
    const pendingToken = getPendingInvitationToken();
    if (pendingToken) {
      router.replace(`/invitation?token=${pendingToken}&from_invitation=true`);
    }
  }, [authLoading, user, router]);

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center border-t-4 border-b-4 border-sky-100 bg-white">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await workspaces.create({ name: name.trim(), region: "US" });
      await refresh();
      router.replace("/dashboard");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen border-t-4 border-b-4 border-sky-100 bg-white">
      <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 py-12">
        <Link href="/dashboard" className="mb-8 flex items-center gap-2">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100">
            <svg
              width="20"
              height="20"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16 4c-2 4-8 12-8 18a8 8 0 1 0 16 0c0-6-6-14-8-18z"
                fill="url(#ws-drop)"
              />
              <defs>
                <linearGradient id="ws-drop" x1="8" y1="4" x2="24" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#7dd3fc" />
                  <stop offset="1" stopColor="#14b8a6" />
                </linearGradient>
              </defs>
            </svg>
          </span>
          <span className="text-lg font-semibold text-slate-800">Sattva</span>
        </Link>

        <h1 className="mb-10 text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Create Your Practice Space
        </h1>

        <form onSubmit={handleSubmit} className="w-full space-y-8">
          {/* Logo upload */}
          <div className="flex flex-col items-center">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-40 w-40 shrink-0 flex-col items-center justify-center rounded-sattva-lg border-2 border-dashed border-slate-200 bg-slate-50/80 transition hover:border-slate-300 hover:bg-slate-100"
            >
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Space logo preview"
                  className="h-full w-full rounded-sattva object-cover"
                />
              ) : (
                <>
                  <svg
                    className="mb-2 h-10 w-10 text-slate-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <span className="text-xs text-slate-400">Upload</span>
                </>
              )}
            </button>
            <p className="mt-3 text-center text-sm text-slate-400">
              Add a space logo (recommended size 256 × 256px)
            </p>
          </div>

          {/* Workspace name */}
          <div>
            <label
              htmlFor="workspace-name"
              className="mb-2 flex items-center gap-1.5 text-sm font-medium text-slate-700"
            >
              Workspace Name
              <span className="text-red-500">*</span>
              <span
                className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-200 text-[10px] text-slate-500"
                title="Choose a name for your team or project"
              >
                ?
              </span>
            </label>
            <input
              id="workspace-name"
              type="text"
              placeholder="e.g. Acme Inc"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-sattva-lg border border-slate-200 bg-slate-50/80 px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sattva focus:bg-white focus:outline-none focus:ring-2 focus:ring-sattva/20"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={submitting || !name.trim()}
            className="w-full py-3.5"
          >
            {submitting ? "Creating..." : "Create Workspace"}
          </Button>
        </form>
      </div>
    </div>
  );
}
