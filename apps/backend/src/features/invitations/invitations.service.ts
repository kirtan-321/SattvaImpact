import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { INVITATION_EXPIRY_DAYS } from '@sattva/config';
import { UserWorkspaceInvitation } from '../../database/entities/user-workspace-invitation.entity.js';
import { UserWorkspace } from '../../database/entities/user-workspace.entity.js';
import { Role } from '../../database/entities/role.entity.js';
import { Workspace } from '../../database/entities/workspace.entity.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
import { AuditService } from '../audit/audit.service.js';
import { MailService } from '../../common/mail/mail.service.js';

@Injectable()
export class InvitationsService {
  private readonly logger = new Logger(InvitationsService.name);

  constructor(
    @InjectRepository(UserWorkspaceInvitation)
    private readonly invitationRepo: Repository<UserWorkspaceInvitation>,
    @InjectRepository(UserWorkspace)
    private readonly userWorkspaceRepo: Repository<UserWorkspace>,
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
    @InjectRepository(Workspace)
    private readonly workspaceRepo: Repository<Workspace>,
    private readonly auditService: AuditService,
    private readonly mailService: MailService,
  ) {}

  async create(
    workspaceId: string,
    userId: string,
    dto: CreateInvitationDto,
  ): Promise<UserWorkspaceInvitation> {
    const role = await this.roleRepo.findOne({
      where: { workspaceId, id: dto.roleId },
    });
    if (!role) throw new BadRequestException('Invalid role');
    const existing = await this.invitationRepo.findOne({
      where: { workspaceId, email: dto.email, acceptedAt: IsNull() },
    });
    if (existing && new Date() < existing.expiresAt) {
      throw new BadRequestException('Invitation already sent to this email');
    }
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + INVITATION_EXPIRY_DAYS);
    const invitation = this.invitationRepo.create({
      workspaceId,
      email: dto.email,
      roleId: dto.roleId,
      token,
      expiresAt,
    });
    await this.invitationRepo.save(invitation);
    await this.sendInvitationEmail(invitation.email, invitation.token, invitation.expiresAt);
    await this.auditService.log({
      workspaceId,
      userId,
      action: 'invitation.created',
      entityType: 'invitation',
      entityId: invitation.id,
      metadata: { email: dto.email, roleId: dto.roleId },
    });
    return invitation;
  }

  async findByToken(token: string): Promise<UserWorkspaceInvitation | null> {
    const inv = await this.invitationRepo.findOne({
      where: { token },
      relations: ['workspace', 'role'],
    });
    if (!inv || inv.acceptedAt || new Date() > inv.expiresAt) return null;
    return inv;
  }

  async accept(token: string, userId: string): Promise<{ workspaceId: string }> {
    const inv = await this.findByToken(token);
    if (!inv) throw new BadRequestException('Invalid or expired invitation');
    const existing = await this.userWorkspaceRepo.findOne({
      where: { userId, workspaceId: inv.workspaceId },
    });
    if (existing) {
      await this.invitationRepo.update({ id: inv.id }, { acceptedAt: new Date() });
      return { workspaceId: inv.workspaceId };
    }
    const uw = this.userWorkspaceRepo.create({
      userId,
      workspaceId: inv.workspaceId,
      roleId: inv.roleId,
      owner: false,
    });
    await this.userWorkspaceRepo.save(uw);
    await this.invitationRepo.update({ id: inv.id }, { acceptedAt: new Date() });
    await this.auditService.log({
      workspaceId: inv.workspaceId,
      userId,
      action: 'invitation.accepted',
      entityType: 'invitation',
      entityId: inv.id,
      metadata: {},
    });
    return { workspaceId: inv.workspaceId };
  }

  async decline(token: string, userId: string): Promise<void> {
    const inv = await this.invitationRepo.findOne({ where: { token } });
    if (inv && !inv.acceptedAt) {
      await this.auditService.log({
        workspaceId: inv.workspaceId,
        userId,
        action: 'invitation.declined',
        entityType: 'invitation',
        entityId: inv.id,
        metadata: {},
      });
    }
  }

  async listByWorkspace(workspaceId: string): Promise<UserWorkspaceInvitation[]> {
    return this.invitationRepo.find({
      where: { workspaceId },
      relations: ['role'],
      order: { createdAt: 'DESC' },
    });
  }

  private async sendInvitationEmail(to: string, token: string, expiresAt: Date): Promise<void> {
    if (!this.mailService.isConfigured) {
      this.logger.warn(
        `Mail not configured (set SMTP_HOST, SMTP_USER, SMTP_PASS). Invitation email to ${to} was not sent.`,
      );
      return;
    }
    const baseUrl = (process.env.FRONTEND_URL ?? 'http://localhost:3000').replace(/\/$/, '');
    const link = `${baseUrl}/invitation?token=${encodeURIComponent(token)}`;
    const expiresAtStr = expiresAt.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    await this.mailService.send({
      to,
      subject: 'You\'re invited to a Sattva workspace',
      text: `You have been invited to join a workspace. Open this link to accept: ${link}\n\nThe invitation expires at ${expiresAtStr}.`,
      html: `<p>You have been invited to join a workspace.</p><p><a href="${link}">Accept invitation</a></p><p>The invitation expires at ${expiresAtStr}.</p>`,
    });
  }

  async revoke(workspaceId: string, invitationId: string, userId: string): Promise<void> {
    const inv = await this.invitationRepo.findOne({
      where: { id: invitationId, workspaceId },
    });
    if (!inv) throw new NotFoundException('Invitation not found');
    await this.invitationRepo.remove(inv);
    await this.auditService.log({
      workspaceId,
      userId,
      action: 'invitation.revoked',
      entityType: 'invitation',
      entityId: invitationId,
      metadata: {},
    });
  }
}
