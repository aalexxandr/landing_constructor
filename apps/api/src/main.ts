import { execSync } from 'node:child_process';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { patchNestJsSwagger } from 'nestjs-zod';

async function bootstrap() {
  process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5433/landing_builder?schema=public';

  if (process.env.SKIP_DB_BOOTSTRAP !== '1') {
    execSync('prisma migrate deploy', { stdio: 'inherit' });
    execSync('tsx prisma/seed.ts', { stdio: 'inherit' });
  }

  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));

  app.use(helmet());
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  });

  app.setGlobalPrefix('api');

  patchNestJsSwagger();
  const config = new DocumentBuilder()
    .setTitle('Landing Builder API')
    .setDescription('REST API for the landing page builder')
    .setVersion('1.0')
    .addTag('landings')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = parseInt(process.env.PORT ?? '4000', 10);
  await app.listen(port);
}

void bootstrap();
