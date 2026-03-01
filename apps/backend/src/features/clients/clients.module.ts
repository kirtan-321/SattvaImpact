import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Client } from '../../database/entities/client.entity.js';
import { RolePermission } from '../../database/entities/role-permission.entity.js';
import { User } from '../../database/entities/user.entity.js';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';
import { ClientsController } from './clients.controller.js';
import { ClientsService } from './clients.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Client, User, UserWorkspace, RolePermission]),
  ],
  controllers: [ClientsController],
  providers: [ClientsService],
  exports: [ClientsService],
})
export class ClientsFeatureModule {}
