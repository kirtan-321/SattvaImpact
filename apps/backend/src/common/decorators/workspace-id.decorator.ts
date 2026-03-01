import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const WorkspaceId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<{ workspaceId?: string }>();
    const id = request.workspaceId;
    if (!id) {
      throw new Error('Workspace context not set');
    }
    return id;
  },
);
