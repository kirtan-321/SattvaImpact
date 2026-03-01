import { Controller, Get, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiBearerAuth, ApiCookieAuth, ApiBody } from '@nestjs/swagger';
import { WorkspaceMembersService } from './workspace-members.service.js';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto.js';
import { WorkspaceGuard } from '../../common/guards/workspace.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { WorkspaceId } from '../../common/decorators/workspace-id.decorator.js';
import { User } from '../../database/entities/user.entity.js';

@ApiTags('Workspace Members')
@Controller('workspace-members')
@UseGuards(WorkspaceGuard, PermissionsGuard)
export class WorkspaceMembersController {
  constructor(private readonly membersService: WorkspaceMembersService) {}

  @Get()
  @RequirePermissions('users:read')
  @ApiOperation({ summary: 'List workspace members' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  async list(@WorkspaceId() workspaceId: string) {
    const members = await this.membersService.list(workspaceId);
    return members.map((m) => ({
      id: m.id,
      userId: m.userId,
      roleId: m.roleId,
      owner: m.owner,
      createdAt: m.createdAt,
      user: m.user ? { id: m.user.id, email: m.user.email, firstName: m.user.firstName, lastName: m.user.lastName } : null,
      role: (m as { role?: { id: string; name: string; slug: string } }).role ? { id: (m as { role: { id: string } }).role.id, name: (m as { role: { name: string } }).role.name, slug: (m as { role: { slug: string } }).role.slug } : null,
    }));
  }

  @Patch(':id/role')
  @RequirePermissions('users:update_role')
  @ApiOperation({ summary: 'Update member role' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiParam({ name: 'id' })
  @ApiBody({ type: UpdateMemberRoleDto })
  async updateRole(@WorkspaceId() workspaceId: string, @CurrentUser() user: User, @Param('id') id: string, @Body() dto: UpdateMemberRoleDto) {
    await this.membersService.updateRole(workspaceId, id, dto.roleId, user.id);
    return { success: true };
  }

  @Delete(':id')
  @RequirePermissions('users:remove')
  @ApiOperation({ summary: 'Remove member' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiParam({ name: 'id' })
  async remove(@WorkspaceId() workspaceId: string, @CurrentUser() user: User, @Param('id') id: string) {
    await this.membersService.remove(workspaceId, id, user.id);
    return { success: true };
  }
}
