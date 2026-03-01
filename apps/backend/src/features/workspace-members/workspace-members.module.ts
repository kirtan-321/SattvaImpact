import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';
import { User } from '../../database/entities/user.entity.js';
import { Role } from '../../database/entities/role.entity.js';
import { RolePermission } from '../../database/entities/role-permission.entity.js';
import { WorkspaceMembersService } from './workspace-members.service.js';
import { WorkspaceMembersController } from './workspace-members.controller.js';
import { AuditFeatureModule } from '../audit/audit.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserWorkspace, User, Role, RolePermission]),
    AuditFeatureModule,
  ],
  providers: [WorkspaceMembersService],
  controllers: [WorkspaceMembersController],
  exports: [WorkspaceMembersService],
})
export class WorkspaceMembersFeatureModule {}
