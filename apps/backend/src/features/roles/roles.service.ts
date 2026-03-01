import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../database/entities/role.entity.js';
import { Permission } from '../../database/entities/permission.entity.js';
import { RolePermission } from '../../database/entities/role-permission.entity.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepo: Repository<RolePermission>,
  ) {}

  async findByWorkspace(workspaceId: string): Promise<Role[]> {
    return this.roleRepo.find({
      where: { workspaceId },
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(workspaceId: string, roleId: string): Promise<Role> {
    const role = await this.roleRepo.findOne({
      where: { id: roleId, workspaceId },
      relations: ['rolePermissions', 'rolePermissions.permission'],
    });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async getPermissionsForWorkspace(workspaceId: string): Promise<Permission[]> {
    return this.permissionRepo.find({
      where: { workspaceId },
      order: { group: 'ASC', slug: 'ASC' },
    });
  }
}
