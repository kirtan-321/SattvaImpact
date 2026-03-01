import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/filters/http-exception.filter.js';

const isProduction = process.env.NODE_ENV === 'production';

/** Parse CORS allowed origins: comma-separated FRONTEND_URL or single value. */
function getAllowedOrigins(): string[] | string {
  const raw = process.env.FRONTEND_URL || 'http://localhost:3000';
  const origins = raw.split(',').map((o) => o.trim()).filter(Boolean);
  return origins.length === 1 ? origins[0]! : origins;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(
    helmet({
      contentSecurityPolicy: !isProduction,
      crossOriginEmbedderPolicy: false,
    }),
  );
  app.use(cookieParser());
  app.useGlobalFilters(new AllExceptionsFilter());

  app.enableCors({
    origin: getAllowedOrigins(),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      disableErrorMessages: isProduction,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Sattva API')
    .setDescription('Multi-tenant SaaS platform API')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', in: 'header' },
      'bearer',
    )
    .addCookieAuth('access_token')
    .addTag('Auth', 'Authentication: login, signup, Google, refresh, logout, me')
    .addTag('Users', 'Current user profile')
    .addTag('Workspaces', 'Workspace CRUD and active workspace')
    .addTag('Invitations', 'Workspace invitations')
    .addTag('Roles', 'Workspace roles and permissions')
    .addTag('Workspace Members', 'Workspace member management')
    .addTag('Audit', 'Audit logs')
    .addTag('Clients', 'Client management (multi-tenant)')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    jsonDocumentUrl: 'api/docs/json',
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
    },
  });

  const port = Number(process.env.PORT) || 8000;
  await app.listen(port, '0.0.0.0');
  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.log(`Backend listening on http://localhost:${port}`);
    // eslint-disable-next-line no-console
    console.log(`Swagger docs at http://localhost:${port}/api/docs`);
  }
}

bootstrap().catch((err: unknown) => {
  // Log startup failure so App Runner / CloudWatch show the real reason for exit code 1
  console.error('[Sattva] Startup failed:', err instanceof Error ? err.message : String(err));
  if (err instanceof Error && err.stack) {
    console.error(err.stack);
  }
  process.exit(1);
});
