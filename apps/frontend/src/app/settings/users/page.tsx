"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { useWorkspace } from "@/contexts/workspace-context";
import {
  workspaceMembers,
  invitations,
  roles,
  type WorkspaceMemberRow,
  type InvitationRow,
  type RoleDto,
} from "@/lib/api";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from "@repo/ui";
import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsUsersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { activeWorkspaceId, loading: workspaceLoading } = useWorkspace();
  const [members, setMembers] = useState<WorkspaceMemberRow[]>([]);
  const [invitationList, setInvitationList] = useState<InvitationRow[]>([]);
  const [rolesList, setRolesList] = useState<RoleDto[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRoleId, setInviteRoleId] = useState("");
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || authLoading) {
      if (!authLoading && !user) router.replace("/login");
      return;
    }
    if (!activeWorkspaceId || workspaceLoading) {
      if (!workspaceLoading && !activeWorkspaceId) router.replace("/workspace/create");
      return;
    }
    setLoading(true);
    setError("");
    Promise.all([
      workspaceMembers.list(),
      invitations.list(),
      roles.list(),
    ])
      .then(([m, i, r]) => {
        setMembers(m);
        setInvitationList(i.filter((inv) => !inv.acceptedAt));
        setRolesList(r);
        if (r.length && !inviteRoleId) setInviteRoleId(r.find((x) => x.slug === "member")?.id ?? r[0].id);
      })
      .catch(() => setError("Failed to load"))
      .finally(() => setLoading(false));
  }, [user, authLoading, activeWorkspaceId, workspaceLoading, router, inviteRoleId]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInviting(true);
    try {
      await invitations.create({ email: inviteEmail, roleId: inviteRoleId });
      const list = await invitations.list();
      setInvitationList(list.filter((inv) => !inv.acceptedAt));
      setInviteEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invite failed");
    } finally {
      setInviting(false);
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      await invitations.revoke(id);
      const list = await invitations.list();
      setInvitationList(list.filter((inv) => !inv.acceptedAt));
    } catch {
      setError("Failed to revoke");
    }
  };

  if (authLoading || !user || workspaceLoading || !activeWorkspaceId) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <Skeleton className="h-10 w-10" rounded="full" />
        <Skeleton className="h-5 w-32" rounded="sm" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50 sm:text-2xl">
        Users
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>Invite user</CardTitle>
          <CardDescription>Send an invitation by email.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleInvite} className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="min-w-0 flex-1 space-y-2 sm:min-w-[200px]">
              <Label htmlFor="invite-email">Email</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="colleague@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
            </div>
            <div className="min-w-0 flex-1 space-y-2 sm:min-w-[140px]">
              <Label htmlFor="invite-role">Role</Label>
              <select
                id="invite-role"
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-950"
                value={inviteRoleId}
                onChange={(e) => setInviteRoleId(e.target.value)}
              >
                {rolesList.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" variant="primary" disabled={inviting} className="w-full sm:w-auto">
              {inviting ? "Sending..." : "Invite"}
            </Button>
          </form>
          {error && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>People in this workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 py-3">
                  <Skeleton className="h-9 w-9" rounded="full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" rounded="sm" />
                    <Skeleton className="h-3 w-32" rounded="sm" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {members.map((m) => (
                <li
                  key={m.id}
                  className="flex flex-col gap-1 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {m.user?.firstName} {m.user?.lastName} ({m.user?.email})
                    </p>
                    <p className="text-sm text-slate-500">
                      {m.role?.name} {m.owner ? "• Owner" : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pending invitations</CardTitle>
          <CardDescription>Invitations not yet accepted.</CardDescription>
        </CardHeader>
        <CardContent>
          {invitationList.length === 0 ? (
            <p className="text-sm text-slate-500">No pending invitations.</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {invitationList.map((inv) => (
                <li
                  key={inv.id}
                  className="flex flex-col gap-2 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{inv.email}</p>
                    <p className="text-sm text-slate-500">
                      {inv.role?.name} • Expires {new Date(inv.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRevoke(inv.id)}
                    className="w-full sm:w-auto"
                  >
                    Revoke
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
