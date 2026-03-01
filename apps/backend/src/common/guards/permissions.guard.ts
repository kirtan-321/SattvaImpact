import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';
import { RolePermission } from '../../database/entities/role-permission.entity.js';
import { Permission } from '../../database/entities/permission.entity.js';
import { PERMISSIONS_KEY } from '../decorators/require-permissions.decorator.js';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(UserWorkspace)
    private readonly userWorkspaceRepo: Repository<UserWorkspace>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepo: Repository<RolePermission>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredPermissions?.length) {
      return true;
    }
    const request = context.switchToHttp().getRequest<{
      user: { id: string };
      workspaceId: string;
    }>();
    const membership = await this.userWorkspaceRepo.findOne({
      where: {
        userId: request.user.id,
        workspaceId: request.workspaceId,
      },
    });
    if (!membership) {
      throw new ForbiddenException('Workspace membership not found');
    }
    if (membership.owner) {
      return true;
    }
    const rolePerms = await this.rolePermissionRepo.find({
      where: { roleId: membership.roleId },
      relations: ['permission'],
    });
    const userSlugs = new Set(
      rolePerms.map((rp) => (rp.permission as Permission).slug),
    );
    const hasAll = requiredPermissions.every((p) => userSlugs.has(p));
    if (!hasAll) {
      throw new ForbiddenException('Insufficient permissions');
    }
    return true;
  }
}
