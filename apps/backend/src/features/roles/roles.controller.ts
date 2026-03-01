import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';
import { RolesService } from './roles.service.js';
import { WorkspaceGuard } from '../../common/guards/workspace.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { WorkspaceId } from '../../common/decorators/workspace-id.decorator.js';

@ApiTags('Roles')
@Controller('roles')
@UseGuards(WorkspaceGuard, PermissionsGuard)
@RequirePermissions('roles:read')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @ApiOperation({ summary: 'List roles for the workspace' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  async list(@WorkspaceId() workspaceId: string) {
    const roles = await this.rolesService.findByWorkspace(workspaceId);
    return roles.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      createdAt: r.createdAt,
    }));
  }

  @Get('permissions')
  @ApiOperation({ summary: 'List permissions for the workspace' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  async listPermissions(@WorkspaceId() workspaceId: string) {
    const permissions = await this.rolesService.getPermissionsForWorkspace(workspaceId);
    return permissions.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      group: p.group,
      description: p.description,
    }));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get role by ID with permissions' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async getOne(@WorkspaceId() workspaceId: string, @Param('id') id: string) {
    const role = await this.rolesService.findOne(workspaceId, id);
    const permissions = (role.rolePermissions ?? []).map(
      (rp) => (rp as { permission: { id: string; slug: string; name: string } }).permission,
    );
    return {
      id: role.id,
      name: role.name,
      slug: role.slug,
      createdAt: role.createdAt,
      permissions,
    };
  }
}
