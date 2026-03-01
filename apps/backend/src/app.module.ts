import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { DatabaseModule } from './database/database.module.js';
import { MailModule } from './common/mail/mail.module.js';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { AuthFeatureModule } from './features/auth/auth.module.js';
import { UsersFeatureModule } from './features/users/users.module.js';
import { WorkspacesFeatureModule } from './features/workspaces/workspaces.module.js';
import { InvitationsFeatureModule } from './features/invitations/invitations.module.js';
import { RolesFeatureModule } from './features/roles/roles.module.js';
import { WorkspaceMembersFeatureModule } from './features/workspace-members/workspace-members.module.js';
import { AuditFeatureModule } from './features/audit/audit.module.js';
import { ClientsFeatureModule } from './features/clients/clients.module.js';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({   
      isGlobal: true,
      envFilePath: '../../.env',
    }),
    DatabaseModule,
    MailModule,
    AuthFeatureModule,
    UsersFeatureModule,
    WorkspacesFeatureModule,
    InvitationsFeatureModule,
    RolesFeatureModule,
    WorkspaceMembersFeatureModule,
    AuditFeatureModule,
    ClientsFeatureModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
