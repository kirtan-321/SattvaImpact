import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
  ApiCookieAuth,
} from '@nestjs/swagger';
import { ClientsService } from './clients.service.js';
import { CreateClientDto } from './dto/create-client.dto.js';
import { UpdateClientDto } from './dto/update-client.dto.js';
import { WorkspaceGuard } from '../../common/guards/workspace.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator.js';
import { WorkspaceId } from '../../common/decorators/workspace-id.decorator.js';
import { ClientType } from '../../database/entities/client.entity.js';

@ApiTags('Clients')
@Controller('clients')
@UseGuards(WorkspaceGuard, PermissionsGuard)
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Post()
  @RequirePermissions('clients:create')
  @ApiOperation({ summary: 'Create a client' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiBody({ type: CreateClientDto, description: 'Client payload' })
  async create(@WorkspaceId() workspaceId: string, @Body() dto: CreateClientDto) {
    const client = await this.clientsService.create(workspaceId, dto);
    return this.toResponse(client);
  }

  @Get()
  @RequirePermissions('clients:read')
  @ApiOperation({ summary: 'List clients for the workspace' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  async list(@WorkspaceId() workspaceId: string) {
    const clients = await this.clientsService.findAll(workspaceId);
    return clients.map((c) => this.toResponse(c));
  }

  @Get(':id')
  @RequirePermissions('clients:read')
  @ApiOperation({ summary: 'Get client by ID' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async getOne(@WorkspaceId() workspaceId: string, @Param('id') id: string) {
    const client = await this.clientsService.findOne(workspaceId, id);
    return this.toResponseWithChildren(client);
  }

  @Patch(':id')
  @RequirePermissions('clients:update')
  @ApiOperation({ summary: 'Update a client' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiBody({ type: UpdateClientDto, description: 'Partial client payload' })
  async update(
    @WorkspaceId() workspaceId: string,
    @Param('id') id: string,
    @Body() dto: UpdateClientDto,
  ) {
    const client = await this.clientsService.update(workspaceId, id, dto);
    return this.toResponse(client);
  }

  @Delete(':id')
  @RequirePermissions('clients:delete')
  @ApiOperation({ summary: 'Soft-delete a client' })
  @ApiBearerAuth('bearer')
  @ApiCookieAuth('access_token')
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async remove(@WorkspaceId() workspaceId: string, @Param('id') id: string) {
    await this.clientsService.remove(workspaceId, id);
    return { success: true };
  }

  private toResponse(client: { id: string; type: ClientType; parentId: string | null; workspaceId: string; createdAt: Date; updatedAt: Date }) {
    return {
      id: client.id,
      type: client.type,
      parentId: client.parentId,
      workspaceId: client.workspaceId,
      createdAt: client.createdAt,
      updatedAt: client.updatedAt,
    };
  }

  private toResponseWithChildren(
    client: { id: string; type: ClientType; parentId: string | null; workspaceId: string; createdAt: Date; updatedAt: Date; parent?: { id: string } | null; children?: { id: string }[] },
  ) {
    return {
      ...this.toResponse(client),
      parent: client.parent ? { id: client.parent.id } : null,
      children: (client.children ?? []).map((c) => ({ id: c.id })),
    };
  }
}
