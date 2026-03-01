import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBody, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';
import { WorkspacesService } from './workspaces.service.js';
import { CreateWorkspaceDto } from './dto/create-workspace.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { WorkspaceGuard } from '../../common/guards/workspace.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { WorkspaceId } from '../../common/decorators/workspace-id.decorator.js';
import { User } from '../../database/entities/user.entity.js';
import { COOKIE_NAMES } from '@sattva/config';

@ApiTags('Workspaces')
@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new workspace' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiBody({ type: CreateWorkspaceDto, description: 'Workspace payload' })
  async create(@CurrentUser() user: User, @Body() dto: CreateWorkspaceDto) {
    const workspace = await this.workspacesService.create(user.id, dto);
    return {
      id: workspace.id,
      name: workspace.name,
      region: workspace.region,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
    };
  }

  @Get()
  @ApiOperation({ summary: 'List workspaces for the current user' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  async list(@CurrentUser() user: User) {
    const workspaces = await this.workspacesService.findForUser(user.id);
    return workspaces.map((w) => ({
      id: w.id,
      name: w.name,
      region: w.region,
      createdAt: w.createdAt,
      updatedAt: w.updatedAt,
    }));
  }

  @Get('active')
  @UseGuards(WorkspaceGuard)
  @ApiOperation({ summary: 'Get active workspace (from cookie)' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  async getActive(@WorkspaceId() workspaceId: string) {
    const w = await this.workspacesService.findOneInWorkspace(workspaceId, '');
    return {
      id: w.id,
      name: w.name,
      region: w.region,
      createdAt: w.createdAt,
      updatedAt: w.updatedAt,
    };
  }

  @Post('switch')
  @ApiOperation({ summary: 'Switch active workspace (sets cookie)' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiBody({ schema: { type: 'object', properties: { workspaceId: { type: 'string', format: 'uuid' } }, required: ['workspaceId'] } })
  async switch(
    @CurrentUser() user: User,
    @Body('workspaceId') workspaceId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const workspaces = await this.workspacesService.findForUser(user.id);
    const allowed = workspaces.some((w) => w.id === workspaceId);
    if (!allowed || !workspaceId) {
      return { success: false, message: 'Invalid workspace' };
    }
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
}
