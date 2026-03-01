import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';
import { OAuth2Client } from 'google-auth-library';
import { Request } from 'express';

@Injectable()
export class GoogleStrategy extends PassportStrategy(
  Strategy,
  'google-id-token',
) {
  private googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  async validate(req: Request) {
    // Support both snake_case and camelCase
    const idToken = req.body?.id_token || req.body?.idToken;

    if (!idToken) {
      throw new UnauthorizedException('Missing Google ID token');
    }

    const ticket = await this.googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) throw new UnauthorizedException('Invalid Google token');

    return {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
    };
  }
}
