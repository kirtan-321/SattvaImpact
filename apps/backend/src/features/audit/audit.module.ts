import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from '../../database/entities/audit-log.entity.js';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';
import { RolePermission } from '../../database/entities/role-permission.entity.js';
import { AuditService } from './audit.service.js';
import { AuditController } from './audit.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog, UserWorkspace, RolePermission])],
  providers: [AuditService],
  controllers: [AuditController],
  exports: [AuditService],
})
export class AuditFeatureModule {}
