import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBody, ApiParam, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';
import { InvitationsService } from './invitations.service.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { WorkspaceGuard } from '../../common/guards/workspace.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { WorkspaceId } from '../../common/decorators/workspace-id.decorator.js';
import { User } from '../../database/entities/user.entity.js';
import { COOKIE_NAMES } from '@sattva/config';

@ApiTags('Invitations')
@Controller('invitations')
@UseGuards(JwtAuthGuard)
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @Post()
  @UseGuards(WorkspaceGuard, PermissionsGuard)
  @RequirePermissions('invitations:create')
  @ApiOperation({ summary: 'Create an invitation' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiBody({ type: CreateInvitationDto, description: 'Invitation payload' })
  async create(
    @WorkspaceId() workspaceId: string,
    @CurrentUser() user: User,
    @Body() dto: CreateInvitationDto,
  ) {
    const inv = await this.invitationsService.create(workspaceId, user.id, dto);
    return {
      id: inv.id,
      email: inv.email,
      roleId: inv.roleId,
      expiresAt: inv.expiresAt,
      createdAt: inv.createdAt,
    };
  }

  @Get('by-token/:token')
  @Public()
  @ApiOperation({ summary: 'Get invitation by token (public)' })
  async getByToken(@Param('token') token: string) {
    const inv = await this.invitationsService.findByToken(token);
    if (!inv) return { valid: false };
    return {
      valid: true,
      email: inv.email,
      workspace: inv.workspace ? { id: inv.workspace.id, name: inv.workspace.name } : null,
      role: inv.role ? { id: inv.role.id, name: inv.role.name } : null,
    };
  }

  @Post('accept')
  @ApiOperation({ summary: 'Accept invitation' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiBody({ schema: { type: 'object', properties: { token: { type: 'string' } }, required: ['token'] } })
  async accept(
    @Body('token') token: string,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { workspaceId } = await this.invitationsService.accept(token, user.id);
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie(COOKIE_NAMES.ACTIVE_WORKSPACE_ID, workspaceId, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'strict' : 'lax',
      maxAge: 365 * 24 * 60 * 60 * 1000,
      path: '/',
    });
    return { success: true, workspaceId };
  }

  @Post('decline')
  @ApiOperation({ summary: 'Decline invitation' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiBody({ schema: { type: 'object', properties: { token: { type: 'string' } }, required: ['token'] } })
  async decline(@Body('token') token: string, @CurrentUser() user: User) {
    await this.invitationsService.decline(token, user.id);
    return { success: true };
  }

  @Get()
  @UseGuards(WorkspaceGuard, PermissionsGuard)
  @RequirePermissions('invitations:read')
  @ApiOperation({ summary: 'List invitations for workspace' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  async list(@WorkspaceId() workspaceId: string) {
    const list = await this.invitationsService.listByWorkspace(workspaceId);
    return list.map((inv) => ({
      id: inv.id,
      email: inv.email,
      roleId: inv.roleId,
      role: inv.role ? { id: inv.role.id, name: inv.role.name } : null,
      expiresAt: inv.expiresAt,
      acceptedAt: inv.acceptedAt,
      createdAt: inv.createdAt,
    }));
  }

  @Post(':id/revoke')
  @UseGuards(WorkspaceGuard, PermissionsGuard)
  @RequirePermissions('invitations:revoke')
  @ApiOperation({ summary: 'Revoke an invitation' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async revoke(
    @WorkspaceId() workspaceId: string,
    @CurrentUser() user: User,
    @Param('id') id: string,
  ) {
    await this.invitationsService.revoke(workspaceId, id, user.id);
    return { success: true };
  }
}
