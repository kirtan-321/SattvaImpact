"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { useWorkspace } from "@/contexts/workspace-context";
import { roles, type RoleDto, type RoleDetailDto, type PermissionDto } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@repo/ui";
import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsRolesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { activeWorkspaceId, loading: workspaceLoading } = useWorkspace();
  const [rolesList, setRolesList] = useState<RoleDto[]>([]);
  const [permissions, setPermissions] = useState<PermissionDto[]>([]);
  const [selectedRole, setSelectedRole] = useState<RoleDetailDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || authLoading) {
      if (!authLoading && !user) router.replace("/login");
      return;
    }
    if (!activeWorkspaceId || workspaceLoading) {
      if (!workspaceLoading && !activeWorkspaceId) router.replace("/workspace/create");
      return;
    }
    Promise.all([roles.list(), roles.listPermissions()])
      .then(([r, p]) => {
        setRolesList(r);
        setPermissions(p);
      })
      .finally(() => setLoading(false));
  }, [user, authLoading, activeWorkspaceId, workspaceLoading, router]);

  const openRole = (id: string) => {
    roles.get(id).then(setSelectedRole);
  };

  if (authLoading || !user || workspaceLoading || !activeWorkspaceId) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <Skeleton className="h-10 w-10" rounded="full" />
        <Skeleton className="h-5 w-40" rounded="sm" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50 sm:text-2xl">
        Roles & permissions
      </h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Roles</CardTitle>
            <CardDescription>Workspace roles and their permissions.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" rounded="sm" />
                ))}
              </div>
            ) : (
              <ul className="space-y-2">
                {rolesList.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => openRole(r.id)}
                      className={`w-full rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                        selectedRole?.id === r.id
                          ? "bg-slate-100 dark:bg-neutral-800"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      {r.name} ({r.slug})
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {selectedRole ? selectedRole.name : "Select a role"}
            </CardTitle>
            <CardDescription>
              {selectedRole
                ? "Permissions assigned to this role."
                : "Click a role to view its permissions."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedRole?.permissions?.length ? (
              <ul className="space-y-1 text-sm">
                {selectedRole.permissions.map((p) => (
                  <li key={p.id} className="text-slate-600 dark:text-slate-400">
                    {p.slug}
                  </li>
                ))}
              </ul>
            ) : selectedRole ? (
              <p className="text-sm text-slate-500">No permissions.</p>
            ) : (
              <p className="text-sm text-slate-500">—</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All permissions</CardTitle>
          <CardDescription>Permission slugs available in this workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading && permissions.length === 0 ? (
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-6 w-20" rounded="sm" />
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {permissions.map((p) => (
                <span
                  key={p.id}
                  className="rounded-md bg-slate-100 px-2 py-1 text-xs dark:bg-neutral-800"
                >
                  {p.slug}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
