import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Standard application exception with optional details.
 * Use for consistent error responses; the global filter formats it.
 */
export class AppException extends HttpException {
  constructor(
    message: string,
    statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
    public readonly details?: unknown,
  ) {
    super(
      { message, details },
      statusCode,
    );
  }
}
