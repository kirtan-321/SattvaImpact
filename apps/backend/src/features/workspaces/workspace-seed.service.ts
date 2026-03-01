import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import {
  DEFAULT_ROLE_SLUGS,
  PERMISSION_SLUGS,
  OWNER_PERMISSION_SLUGS,
  ADMIN_PERMISSION_SLUGS,
  MEMBER_PERMISSION_SLUGS,
} from '@sattva/config';
import { Workspace } from '../../database/entities/workspace.entity.js';
import { Role } from '../../database/entities/role.entity.js';
import { Permission } from '../../database/entities/permission.entity.js';
import { RolePermission } from '../../database/entities/role-permission.entity.js';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';

@Injectable()
export class WorkspaceSeedService {
  constructor(
    @InjectRepository(Workspace)
    private readonly workspaceRepo: Repository<Workspace>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepo: Repository<RolePermission>,
    @InjectRepository(UserWorkspace)
    private readonly userWorkspaceRepo: Repository<UserWorkspace>,
    private readonly dataSource: DataSource,
  ) {}

  async seedForNewWorkspace(workspaceId: string, creatorUserId: string): Promise<void> {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
      const permissions = await this.createPermissions(qr, workspaceId);
      const roles = await this.createRoles(qr, workspaceId);
      await this.assignPermissionsToRoles(qr, workspaceId, roles, permissions);
      await this.addCreatorAsOwner(qr, workspaceId, creatorUserId, roles);
      await qr.commitTransaction();
    } catch (e) {
      await qr.rollbackTransaction();
      throw e;
    } finally {
      await qr.release();
    }
  }

  private async createPermissions(qr: QueryRunner, workspaceId: string): Promise<Permission[]> {
    const manager = qr.manager;
    const perms: Permission[] = [];
    for (const [group, slugs] of Object.entries(PERMISSION_SLUGS)) {
      for (const slug of [...slugs]) {
        const name = slug.replace(':', ' ').replace(/_/g, ' ');
        const p = manager.create(Permission, {
          workspaceId,
          name,
          slug,
          group,
          description: `${group} - ${slug}`,
        });
        await manager.save(Permission, p);
        perms.push(p);
      }
    }
    return perms;
  }

  private async createRoles(qr: QueryRunner, workspaceId: string): Promise<Record<string, Role>> {
    const manager = qr.manager;
    const roleNames = [
      { slug: DEFAULT_ROLE_SLUGS.OWNER, name: 'Owner' },
      { slug: DEFAULT_ROLE_SLUGS.ADMIN, name: 'Admin' },
      { slug: DEFAULT_ROLE_SLUGS.MEMBER, name: 'Member' },
    ];
    const roles: Record<string, Role> = {};
    for (const { slug, name } of roleNames) {
      const r = manager.create(Role, { workspaceId, name, slug });
      await manager.save(Role, r);
      roles[slug] = r;
    }
    return roles;
  }

  private async assignPermissionsToRoles(
    qr: QueryRunner,
    workspaceId: string,
    roles: Record<string, Role>,
    permissions: Permission[],
  ): Promise<void> {
    const manager = qr.manager;
    const slugToPerm = new Map(permissions.map((p) => [p.slug, p]));
    const assign = (roleSlug: string, slugs: string[]) =>
      slugs
        .map((slug) => {
          const perm = slugToPerm.get(slug);
          if (!perm) return null;
          return manager.create(RolePermission, {
            workspaceId,
            roleId: roles[roleSlug].id,
            permissionId: perm.id,
          });
        })
        .filter(Boolean);
    const ownerRps = assign(DEFAULT_ROLE_SLUGS.OWNER, OWNER_PERMISSION_SLUGS);
    const adminRps = assign(DEFAULT_ROLE_SLUGS.ADMIN, ADMIN_PERMISSION_SLUGS);
    const memberRps = assign(DEFAULT_ROLE_SLUGS.MEMBER, MEMBER_PERMISSION_SLUGS);
    for (const rp of [...ownerRps, ...adminRps, ...memberRps]) {
      if (rp) await manager.save(RolePermission, rp);
    }
  }

  private async addCreatorAsOwner(
    qr: QueryRunner,
    workspaceId: string,
    userId: string,
    roles: Record<string, Role>,
  ): Promise<void> {
    const manager = qr.manager;
    const ownerRole = roles[DEFAULT_ROLE_SLUGS.OWNER];
    const uw = manager.create(UserWorkspace, {
      userId,
      workspaceId,
      roleId: ownerRole.id,
      owner: true,
    });
    await manager.save(UserWorkspace, uw);
  }
}
