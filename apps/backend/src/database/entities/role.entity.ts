import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Workspace } from './workspace.entity.js';
import { UserWorkspace } from './user-workspace.entity.js';
import { UserWorkspaceInvitation } from './user-workspace-invitation.entity.js';
import { RolePermission } from './role-permission.entity.js';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'workspace_id' })
  workspaceId: string;

  @ManyToOne(() => Workspace, (w) => w.roles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workspace_id' })
  workspace: Workspace;

  @Column()
  name: string;

  @Column()
  slug: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => UserWorkspace, (uw) => uw.role)
  userWorkspaces: UserWorkspace[];

  @OneToMany(() => UserWorkspaceInvitation, (inv) => inv.role)
  invitations: UserWorkspaceInvitation[];

  @OneToMany(() => RolePermission, (rp) => rp.role)
  rolePermissions: RolePermission[];
}
