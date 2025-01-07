import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CustomLoggerService } from './logger.service';

@Injectable()
@Catch() // 모든 예외를 처리하도록 설정
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: CustomLoggerService) {}

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception.message || 'Internal server error',
    };

    // 로그 작성
    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error('Unexpected Error', exception.stack);
    } else {
      this.logger.warn(`Path: ${request.url}, Code: ${status}, ${exception.message}`);
    }

    response.status(status).json(errorResponse);
  }
}