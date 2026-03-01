import type { Region } from './constants.js';

export interface UserDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceDto {
  id: string;
  name: string;
  region: Region;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMemberDto {
  id: string;
  userId: string;
  workspaceId: string;
  roleId: string;
  owner: boolean;
  user?: UserDto;
  role?: RoleDto;
  createdAt: string;
}

export interface RoleDto {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface PermissionDto {
  id: string;
  workspaceId: string;
  name: string;
  slug: string;
  group: string;
  description: string;
  createdAt: string;
}

export interface InvitationDto {
  id: string;
  workspaceId: string;
  email: string;
  roleId: string;
  token: string;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
  workspace?: WorkspaceDto;
  role?: RoleDto;
}

export interface AuditLogDto {
  id: string;
  workspaceId: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  type: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}
