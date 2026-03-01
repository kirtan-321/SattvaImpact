import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client, ClientType } from '../../database/entities/client.entity.js';
import { CreateClientDto } from './dto/create-client.dto.js';
import { UpdateClientDto } from './dto/update-client.dto.js';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
  ) {}

  async create(workspaceId: string, dto: CreateClientDto): Promise<Client> {
    if (dto.type === ClientType.CHILD && dto.parentId) {
      const parent = await this.clientRepo.findOne({
        where: { id: dto.parentId, workspaceId },
      });
      if (!parent) {
        throw new BadRequestException('Parent client not found in this workspace');
      }
    }
    const client = this.clientRepo.create({
      workspaceId,
      type: dto.type,
      parentId: dto.parentId ?? null,
    });
    return this.clientRepo.save(client);
  }

  async findAll(workspaceId: string): Promise<Client[]> {
    return this.clientRepo.find({
      where: { workspaceId },
      relations: ['parent'],
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(workspaceId: string, id: string): Promise<Client> {
    const client = await this.clientRepo.findOne({
      where: { id, workspaceId },
      relations: ['parent', 'children'],
    });
    if (!client) {
      throw new NotFoundException('Client not found');
    }
    return client;
  }

  async update(workspaceId: string, id: string, dto: UpdateClientDto): Promise<Client> {
    const client = await this.findOne(workspaceId, id);
    const effectiveType = dto.type ?? client.type;
    if (dto.type !== undefined) {
      client.type = dto.type;
    }
    if (dto.parentId !== undefined) {
      if (effectiveType === ClientType.INDIVIDUAL && dto.parentId != null && dto.parentId !== '') {
        throw new BadRequestException('parent_id must not be set when type is INDIVIDUAL');
      }
      if (effectiveType === ClientType.CHILD && (dto.parentId == null || dto.parentId === '')) {
        throw new BadRequestException('parent_id is required when type is CHILD');
      }
      if (dto.parentId && dto.parentId !== client.parentId) {
        const parent = await this.clientRepo.findOne({
          where: { id: dto.parentId, workspaceId },
        });
        if (!parent) {
          throw new BadRequestException('Parent client not found in this workspace');
        }
      }
      client.parentId = dto.parentId == null || dto.parentId === '' ? null : dto.parentId;
    }
    return this.clientRepo.save(client);
  }

  async remove(workspaceId: string, id: string): Promise<void> {
    const client = await this.findOne(workspaceId, id);
    await this.clientRepo.softRemove(client);
  }
}
