import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { UserWorkspace } from './user-workspace.entity.js';
import { UserWorkspaceInvitation } from './user-workspace-invitation.entity.js';
import { Role } from './role.entity.js';
import { Permission } from './permission.entity.js';
import { AuditLog } from './audit-log.entity.js';
import { Client } from './client.entity.js';

export enum WorkspaceRegion {
  US = 'US',
  NP = 'NP',
}

@Entity('workspaces')
export class Workspace {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: WorkspaceRegion,
    default: WorkspaceRegion.US,
  })
  region: WorkspaceRegion;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @OneToMany(() => UserWorkspace, (uw) => uw.workspace)
  userWorkspaces: UserWorkspace[];

  @OneToMany(() => UserWorkspaceInvitation, (inv) => inv.workspace)
  invitations: UserWorkspaceInvitation[];

  @OneToMany(() => Role, (r) => r.workspace)
  roles: Role[];

  @OneToMany(() => Permission, (p) => p.workspace)
  permissions: Permission[];

  @OneToMany(() => AuditLog, (a) => a.workspace)
  auditLogs: AuditLog[];

  @OneToMany(() => Client, (c) => c.workspace)
  clients: Client[];
}
