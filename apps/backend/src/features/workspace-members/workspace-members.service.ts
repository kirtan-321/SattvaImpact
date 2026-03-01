import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';
import { User } from '../../database/entities/user.entity.js';
import { Role } from '../../database/entities/role.entity.js';
import { AuditService } from '../audit/audit.service.js';

@Injectable()
export class WorkspaceMembersService {
  constructor(
    @InjectRepository(UserWorkspace)
    private readonly userWorkspaceRepo: Repository<UserWorkspace>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    private readonly auditService: AuditService,
  ) {}

  async list(workspaceId: string): Promise<UserWorkspace[]> {
    return this.userWorkspaceRepo.find({
      where: { workspaceId },
      relations: ['user', 'role'],
      order: { createdAt: 'ASC' },
    });
  }

  async updateRole(
    workspaceId: string,
    memberId: string,
    roleId: string,
    userId: string,
  ): Promise<UserWorkspace> {
    const role = await this.roleRepo.findOne({ where: { id: roleId, workspaceId } });
    if (!role) throw new BadRequestException('Invalid role');
    const membership = await this.userWorkspaceRepo.findOne({
      where: { id: memberId, workspaceId },
      relations: ['user'],
    });
    if (!membership) throw new NotFoundException('Member not found');
    if (membership.owner) throw new ForbiddenException('Cannot change owner role');
    membership.roleId = roleId;
    await this.userWorkspaceRepo.save(membership);
    await this.auditService.log({
      workspaceId,
      userId,
      action: 'member.role_updated',
      entityType: 'user_workspace',
      entityId: membership.id,
      metadata: { roleId, targetUserId: membership.userId },
    });
    return membership;
  }

  async remove(workspaceId: string, memberId: string, userId: string): Promise<void> {
    const membership = await this.userWorkspaceRepo.findOne({
      where: { id: memberId, workspaceId },
    });
    if (!membership) throw new NotFoundException('Member not found');
    if (membership.owner) throw new ForbiddenException('Cannot remove workspace owner');
    await this.userWorkspaceRepo.remove(membership);
    await this.auditService.log({
      workspaceId,
      userId,
      action: 'member.removed',
      entityType: 'user_workspace',
      entityId: membership.id,
      metadata: { removedUserId: membership.userId },
    });
  }
}
