import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../../database/entities/user.entity.js';
import { COOKIE_NAMES } from '@sattva/config';
import type { AuthTokens } from '@sattva/config';
import { SignUpDto } from './dto/sign-up.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { GoogleLoginDto } from './dto/google-login.dto.js';
import { MailService } from '../../common/mail/mail.service.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async signUp(dto: SignUpDto): Promise<{ user: User; tokens: AuthTokens }> {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already registered');
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = this.userRepo.create({
      email: dto.email,
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
    });
    await this.userRepo.save(user);
    await this.sendWelcomeEmail(user);
    const tokens = await this.issueTokens(user);
    return { user, tokens };
  }

  async login(dto: LoginDto): Promise<{ user: User; tokens: AuthTokens }> {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });
    if (!user || !user.isActive) throw new UnauthorizedException('Invalid credentials');
    if (!user.passwordHash) throw new UnauthorizedException('Use Google to sign in');
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');
    const tokens = await this.issueTokens(user);
    return { user, tokens };
  }

  async googleLogin(dto: GoogleLoginDto): Promise<{ user: User; tokens: AuthTokens }> {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) throw new BadRequestException('Google auth not configured');
    const client = new OAuth2Client(clientId);
    let payload: { sub: string; email?: string; given_name?: string; family_name?: string };
    try {
      const ticket = await client.verifyIdToken({ idToken: dto.idToken, audience: clientId });
      payload = ticket.getPayload() as typeof payload;
      if (!payload?.sub || !payload?.email) throw new BadRequestException('Invalid Google token');
    } catch {
      throw new UnauthorizedException('Invalid Google token');
    }
    let user = await this.userRepo.findOne({ where: { email: payload.email } });
    if (user) {
      if (!user.isActive) throw new UnauthorizedException('Account is disabled');
    } else {
      user = this.userRepo.create({
        email: payload.email,
        passwordHash: null,
        firstName: payload.given_name ?? payload.email.split('@')[0],
        lastName: payload.family_name ?? '',
      });
      await this.userRepo.save(user);
      await this.sendWelcomeEmail(user);
    }
    const tokens = await this.issueTokens(user);
    return { user, tokens };
  }

  async refresh(user: User): Promise<AuthTokens> {
    return this.issueTokens(user);
  }

  async validateUser(id: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id, isActive: true } });
  }

  private async sendWelcomeEmail(user: User): Promise<void> {
    if (!this.mailService.isConfigured) return;
    const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'there';
    const baseUrl = (process.env.FRONTEND_URL ?? 'http://localhost:3000').replace(/\/$/, '');
    await this.mailService.send({
      to: user.email,
      subject: 'Welcome to Sattva',
      text: `Hi ${name},\n\nWelcome to Sattva! Your account has been created. Sign in at ${baseUrl} to get started.\n\n— The Sattva Team`,
      html: `<p>Hi ${name},</p><p>Welcome to Sattva! Your account has been created.</p><p><a href="${baseUrl}">Sign in</a> to get started.</p><p>— The Sattva Team</p>`,
    });
  }

  private async issueTokens(user: User): Promise<AuthTokens> {
    const accessToken = this.jwtService.sign(
      { sub: user.id, email: user.email, type: 'access' },
      { expiresIn: process.env.JWT_ACCESS_EXPIRY ?? '15m' },
    );
    const refreshSecret =
      process.env.JWT_REFRESH_SECRET ?? process.env.JWT_SECRET ?? 'change-me';
    const refreshToken = this.jwtService.sign(
      { sub: user.id, type: 'refresh' },
      { secret: refreshSecret, expiresIn: '7d' },
    );
    const decoded = this.jwtService.decode(accessToken) as { exp: number };
    const expiresIn = decoded?.exp
      ? Math.max(0, decoded.exp - Math.floor(Date.now() / 1000))
      : 900;
    return { accessToken, refreshToken, expiresIn };
  }

  /** Session cookie flags: HttpOnly, Secure (HTTPS in prod), SameSite (Lax dev / Strict prod), Max-Age. */
  setTokenCookies(
    res: { cookie: (name: string, value: string, options: object) => void },
    tokens: AuthTokens,
  ): void {
    const isProduction = process.env.NODE_ENV === 'production';
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? ('strict' as const) : ('lax' as const),
      maxAge: 15 * 60 * 1000,
      path: '/',
    };
    res.cookie(COOKIE_NAMES.ACCESS_TOKEN, tokens.accessToken, cookieOptions);
    res.cookie(COOKIE_NAMES.REFRESH_TOKEN, tokens.refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  clearTokenCookies(res: { clearCookie: (name: string, options?: object) => void }): void {
    const isProduction = process.env.NODE_ENV === 'production';
    const opts = {
      path: '/',
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? ('strict' as const) : ('lax' as const),
    };
    res.clearCookie(COOKIE_NAMES.ACCESS_TOKEN, opts);
    res.clearCookie(COOKIE_NAMES.REFRESH_TOKEN, opts);
  }
}
