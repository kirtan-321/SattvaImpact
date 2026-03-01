import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Workspace } from '../../database/entities/workspace.entity.js';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';
import { Role } from '../../database/entities/role.entity.js';
import { Permission } from '../../database/entities/permission.entity.js';
import { RolePermission } from '../../database/entities/role-permission.entity.js';
import { WorkspacesService } from './workspaces.service.js';
import { WorkspacesController } from './workspaces.controller.js';
import { WorkspaceSeedService } from './workspace-seed.service.js';
import { AuditFeatureModule } from '../audit/audit.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Workspace, UserWorkspace, Role, Permission, RolePermission]),
    AuditFeatureModule,
  ],
  providers: [WorkspacesService, WorkspaceSeedService],
  controllers: [WorkspacesController],
  exports: [WorkspacesService, TypeOrmModule],
})
export class WorkspacesFeatureModule {}
