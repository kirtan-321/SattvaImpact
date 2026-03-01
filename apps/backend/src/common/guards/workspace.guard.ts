import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';
import { User } from '../../database/entities/user.entity.js';

@Injectable()
export class WorkspaceGuard implements CanActivate {
  constructor(
    @InjectRepository(UserWorkspace)
    private readonly userWorkspaceRepo: Repository<UserWorkspace>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      user?: User;
      cookies?: { active_workspace_id?: string };
      body?: { workspaceId?: string };
      query?: { workspaceId?: string };
      workspaceId?: string;
    }>();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }
    const workspaceId =
      request.cookies?.active_workspace_id ??
      request.body?.workspaceId ??
      request.query?.workspaceId;
    if (!workspaceId) {
      throw new ForbiddenException('No active workspace selected');
    }
    const membership = await this.userWorkspaceRepo.findOne({
      where: { userId: user.id, workspaceId },
    });
    if (!membership) {
      throw new ForbiddenException('Access denied to this workspace');
    }
    (request as { workspaceId: string }).workspaceId = workspaceId;
    return true;
  }
}
