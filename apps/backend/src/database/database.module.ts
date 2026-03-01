import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  User,
  Workspace,
  Role,
  Permission,
  UserWorkspace,
  UserWorkspaceInvitation,
  RolePermission,
  AuditLog,
  Client,
} from './entities/index.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        // type: 'postgres',
        // host: process.env.DB_HOST ?? 'localhost',
        // port: parseInt(process.env.DB_PORT ?? '5000', 10),
        // username: process.env.DB_USERNAME ?? 'postgres',
        // password: process.env.DB_PASSWORD ?? 'kirtan123',
        // database: process.env.DB_DATABASE ?? 'sattva',

        type: 'postgres',
        url: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }, // required for Supabase
        synchronize: true,
        autoLoadEntities: true,
        entities: [
          User,
          Workspace,
          Role,
          Permission,
          UserWorkspace,
          UserWorkspaceInvitation,
          RolePermission,
          AuditLog,
          Client,
        ],
        // synchronize: process.env.NODE_ENV !== 'production',
        logging: process.env.DB_LOGGING === 'true',
      }),
    }),
    TypeOrmModule.forFeature([
      User,
      Workspace,
      Role,
      Permission,
      UserWorkspace,
      UserWorkspaceInvitation,
      RolePermission,
      AuditLog,
      Client,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
