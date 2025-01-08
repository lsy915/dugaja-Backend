import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from '@root/app.module';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { CustomLoggerService } from './common/logger.service';
import { AllExceptionsFilter } from './common/exception.filter';

async function bootstrap() {
  
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true });
  
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3000;

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: (origin, callback) => {
      callback(null, true);
    },
    methods: 'GET,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  app.useStaticAssets('upload', {
    prefix: '/upload/',
  });

  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  const logger = app.get(CustomLoggerService);
  app.useGlobalFilters(new AllExceptionsFilter(logger));

  process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    const logger = new CustomLoggerService();
    logger.error('Uncaught Exception', error.stack);
  });

  process.on('unhandledRejection', (reason: any) => {
    console.error('Unhandled Rejection:', reason);
    const logger = new CustomLoggerService();
    logger.error('Unhandled Rejection', reason);
  });

  const config = new DocumentBuilder()
    .setTitle('Dogaja API')
    .setDescription('Dogaja API 문서')
    .setVersion('1.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  app.listen(port);
  console.log('Server Start');
}
bootstrap();
