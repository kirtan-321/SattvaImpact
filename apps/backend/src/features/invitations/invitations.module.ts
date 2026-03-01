import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserWorkspaceInvitation } from '../../database/entities/user-workspace-invitation.entity.js';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';
import { Role } from '../../database/entities/role.entity.js';
import { Workspace } from '../../database/entities/workspace.entity.js';
import { RolePermission } from '../../database/entities/role-permission.entity.js';
import { InvitationsService } from './invitations.service.js';
import { InvitationsController } from './invitations.controller.js';
import { AuditFeatureModule } from '../audit/audit.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserWorkspaceInvitation,
      UserWorkspace,
      Role,
      RolePermission,
      Workspace,
    ]),
    AuditFeatureModule,
  ],
  providers: [InvitationsService],
  controllers: [InvitationsController],
  exports: [InvitationsService],
})
export class InvitationsFeatureModule {}
