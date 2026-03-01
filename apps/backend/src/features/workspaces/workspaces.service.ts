import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workspace, WorkspaceRegion } from '../../database/entities/workspace.entity.js';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';
import { WorkspaceSeedService } from './workspace-seed.service.js';
import { CreateWorkspaceDto } from './dto/create-workspace.dto.js';
import { AuditService } from '../audit/audit.service.js';

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectRepository(Workspace)
    private readonly workspaceRepo: Repository<Workspace>,
    @InjectRepository(UserWorkspace)
    private readonly userWorkspaceRepo: Repository<UserWorkspace>,
    private readonly workspaceSeedService: WorkspaceSeedService,
    private readonly auditService: AuditService,
  ) {}

  async create(userId: string, dto: CreateWorkspaceDto): Promise<Workspace> {
    const region =
      (process.env.REGION as WorkspaceRegion) ?? dto.region ?? WorkspaceRegion.US;
    const workspace = this.workspaceRepo.create({ name: dto.name, region });
    await this.workspaceRepo.save(workspace);
    await this.workspaceSeedService.seedForNewWorkspace(workspace.id, userId);
    await this.auditService.log({
      workspaceId: workspace.id,
      userId,
      action: 'workspace.created',
      entityType: 'workspace',
      entityId: workspace.id,
      metadata: { name: workspace.name, region: workspace.region },
    });
    return workspace;
  }

  async findForUser(userId: string): Promise<Workspace[]> {
    const memberships = await this.userWorkspaceRepo.find({
      where: { userId },
      relations: ['workspace'],
      order: { createdAt: 'ASC' },
    });
    return memberships.map((m) => m.workspace).filter(Boolean);
  }

  async findOneInWorkspace(workspaceId: string, _userId: string): Promise<Workspace> {
    const workspace = await this.workspaceRepo.findOne({ where: { id: workspaceId } });
    if (!workspace) throw new ForbiddenException('Workspace not found');
    return workspace;
  }
}
