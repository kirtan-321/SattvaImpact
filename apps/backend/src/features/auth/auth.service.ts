import {
  Injectable,
  Logger,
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
  private readonly logger = new Logger(AuthService.name);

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
    try {
      await this.mailService.send({
        to: user.email,
        subject: 'Welcome to Sattva',
        text: `Hi ${name},\n\nWelcome to Sattva! Your account has been created. Sign in at ${baseUrl} to get started.\n\n— The Sattva Team`,
        html: `<p>Hi ${name},</p><p>Welcome to Sattva! Your account has been created.</p><p><a href="${baseUrl}">Sign in</a> to get started.</p><p>— The Sattva Team</p>`,
      });
    } catch (err) {
      // Log but do not fail sign-up when SMTP fails (e.g. bad credentials, network)
      this.logger.warn(
        `Welcome email to ${user.email} failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  private async issueTokens(user: User): Promise<AuthTokens> {
    // Access token: must NOT contain type: 'refresh' (used for API auth).
    const accessPayload = { sub: user.id, email: user.email, type: 'access' as const };
    const accessToken = this.jwtService.sign(accessPayload, {
      expiresIn: process.env.JWT_ACCESS_EXPIRY ?? '15m',
    });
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

  /**
   * Set access_token and refresh_token as httpOnly cookies.
   * Same options for both (only maxAge differs) so neither is rejected in dev.
   * Local dev: secure=false, sameSite=lax, path=/, no domain (so localhost:8000 works).
   */
  setTokenCookies(
    res: { cookie: (name: string, value: string, options: object) => void },
    tokens: AuthTokens,
  ): void {
    // In dev (NODE_ENV !== 'production'): secure=false so cookies work on http://localhost
    const isProduction = process.env.NODE_ENV === 'production';
    const secure = isProduction;
    const sameSite = isProduction ? ('strict' as const) : ('lax' as const);
    // path: '/' so cookies are sent on every request; do not restrict to e.g. /auth/refresh
    // domain: leave unset so cookie is for the request host (localhost or 127.0.0.1)
    const baseCookieOptions = {
      httpOnly: true,
      secure,
      sameSite,
      path: '/',
    };

    res.cookie(COOKIE_NAMES.ACCESS_TOKEN, tokens.accessToken, {
      ...baseCookieOptions,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie(COOKIE_NAMES.REFRESH_TOKEN, tokens.refreshToken, {
      ...baseCookieOptions,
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
