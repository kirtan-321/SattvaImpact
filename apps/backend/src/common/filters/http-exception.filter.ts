import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { AppException } from '../exceptions/app.exception.js';

/** Standard error response shape. */
export interface ErrorResponseBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

const isProduction = () => process.env.NODE_ENV === 'production';

function getErrorCode(status: number): string {
  if (status === HttpStatus.BAD_REQUEST) return 'BAD_REQUEST';
  if (status === HttpStatus.UNAUTHORIZED) return 'UNAUTHORIZED';
  if (status === HttpStatus.FORBIDDEN) return 'FORBIDDEN';
  if (status === HttpStatus.NOT_FOUND) return 'NOT_FOUND';
  if (status === HttpStatus.CONFLICT) return 'CONFLICT';
  if (status === HttpStatus.UNPROCESSABLE_ENTITY) return 'VALIDATION_ERROR';
  if (status >= 500) return 'INTERNAL_ERROR';
  return 'ERROR';
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const prod = isProduction();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let details: unknown;

    if (exception instanceof AppException) {
      status = exception.getStatus();
      const payload = exception.getResponse() as { message?: string; details?: unknown };
      message = typeof payload.message === 'string' ? payload.message : message;
      details = payload.details ?? exception.details;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const payload = exception.getResponse();
      const rawMessage =
        typeof payload === 'string'
          ? payload
          : (payload as { message?: string | string[] }).message;

      if (Array.isArray(rawMessage)) {
        message = 'Validation failed';
        details = {
          fields: rawMessage.map((m) => ({
            message: m,
          })),
          messages: rawMessage,
        };
      } else {
        message = typeof rawMessage === 'string' ? rawMessage : message;
      }
    } else if (exception instanceof Error && !prod) {
      message = exception.message;
    }

    if (status >= 500 && exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    }

    const body: ErrorResponseBody & { stack?: string } = {
      success: false,
      error: {
        code: getErrorCode(status),
        message,
        ...(details !== undefined && { details }),
      },
    };
    if (!prod && exception instanceof Error && exception.stack) {
      body.stack = exception.stack;
    }

    res.status(status).json(body);
  }
}
