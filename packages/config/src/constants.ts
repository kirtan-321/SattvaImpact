/**
 * Region enum for workspace data residency (HIPAA-conscious).
 */
export enum Region {
  US = 'US',
  NP = 'NP',
}

/**
 * Default role slugs (workspace-scoped).
 */
export const DEFAULT_ROLE_SLUGS = {
  OWNER: 'owner',
  ADMIN: 'admin',
  MEMBER: 'member',
} as const;

/**
 * Permission groups for workspace-scoped RBAC.
 */
export const PERMISSION_GROUPS = {
  WORKSPACE: 'workspace',
  USERS: 'users',
  ROLES: 'roles',
  INVITATIONS: 'invitations',
  CLIENTS: 'clients',
} as const;

/**
 * Permission slugs by group (workspace-scoped).
 */
export const PERMISSION_SLUGS = {
  [PERMISSION_GROUPS.WORKSPACE]: [
    'workspace:read',
    'workspace:update',
    'workspace:delete',
  ],
  [PERMISSION_GROUPS.USERS]: [
    'users:read',
    'users:invite',
    'users:remove',
    'users:update_role',
  ],
  [PERMISSION_GROUPS.ROLES]: [
    'roles:read',
    'roles:create',
    'roles:update',
    'roles:delete',
    'roles:assign_permissions',
  ],
  [PERMISSION_GROUPS.INVITATIONS]: [
    'invitations:read',
    'invitations:create',
    'invitations:resend',
    'invitations:revoke',
  ],
  [PERMISSION_GROUPS.CLIENTS]: [
    'clients:read',
    'clients:create',
    'clients:update',
    'clients:delete',
  ],
} as const;

/**
 * Owner gets all permissions.
 */
export const OWNER_PERMISSION_SLUGS: string[] = Object.values(
  PERMISSION_SLUGS,
).flat();

/**
 * Admin: all except workspace:delete and roles:delete.
 */
export const ADMIN_PERMISSION_SLUGS: string[] = OWNER_PERMISSION_SLUGS.filter(
  (s) => s !== 'workspace:delete' && s !== 'roles:delete',
);

/**
 * Member: read-only workspace, users:read, roles:read, invitations:read.
 */
export const MEMBER_PERMISSION_SLUGS: string[] = [
  'workspace:read',
  'users:read',
  'roles:read',
  'invitations:read',
  'clients:read',
];

/**
 * Invitation token expiry in days.
 */
export const INVITATION_EXPIRY_DAYS = 7;

/**
 * Cookie names.
 */
export const COOKIE_NAMES = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  ACTIVE_WORKSPACE_ID: 'active_workspace_id',
} as const;
