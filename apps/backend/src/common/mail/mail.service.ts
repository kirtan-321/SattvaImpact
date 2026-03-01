import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

export interface SendMailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
}

@Injectable()
export class MailService {
  private transporter: Transporter | null = null;

  constructor() {
    this.initTransporter();
  }

  private initTransporter(): void {
    const host = process.env.SMTP_HOST;
    const portRaw = process.env.SMTP_PORT?.trim();
    const port = portRaw ? parseInt(portRaw, 10) : 587;
    const portFinal = Number.isFinite(port) ? port : 587;
    const secure = process.env.SMTP_SECURE === 'true';
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass) {
      return;
    }

    this.transporter = nodemailer.createTransport({
      host,
      port: portFinal,
      secure,
      auth: { user, pass },
    });
  }

  get from(): string {
    return process.env.SMTP_FROM ?? process.env.SMTP_USER ?? 'noreply@sattva.local';
  }

  get isConfigured(): boolean {
    return this.transporter != null;
  }

  async send(options: SendMailOptions): Promise<void> {
    if (!this.transporter) {
      return;
    }
    const to = Array.isArray(options.to) ? options.to.join(', ') : options.to;
    await this.transporter.sendMail({
      from: this.from,
      to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      replyTo: options.replyTo,
      cc: options.cc,
      bcc: options.bcc,
    });
  }
}
