import 'reflect-metadata';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { config as loadEnvironment } from 'dotenv';

import { AppModule } from './app.module';

const DEFAULT_HTTP_PORT = 3000;
const ANGULAR_ORIGIN = 'http://localhost:4200';

function loadEnvironmentVariables(logger: Logger): void {
  const result = loadEnvironment();

  if (!result.error) {
    logger.log('Variables de entorno cargadas desde el archivo .env');
    return;
  }

  const errorCode = (result.error as NodeJS.ErrnoException).code;
  if (errorCode !== 'ENOENT') {
    logger.warn(`No fue posible cargar el archivo .env: ${result.error.message}`);
  }
}

function resolveHttpPort(rawPort: string | undefined, logger: Logger): number {
  if (rawPort === undefined || rawPort.trim().length === 0) {
    return DEFAULT_HTTP_PORT;
  }

  const parsedPort = Number(rawPort);
  if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
    logger.warn(
      `PORT="${rawPort}" no es un puerto válido; se usará ${DEFAULT_HTTP_PORT}`,
    );
    return DEFAULT_HTTP_PORT;
  }

  return parsedPort;
}

async function bootstrap(): Promise<void> {
  const bootstrapLogger = new Logger('Bootstrap');

  loadEnvironmentVariables(bootstrapLogger);

  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  app.enableCors({
    origin: ANGULAR_ORIGIN,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Cache-Control', 'Last-Event-ID'],
    credentials: false,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false,
      },
      stopAtFirstError: true,
    }),
  );

  // KafkaEventsRuntime implementa OnApplicationShutdown: al recibir una señal,
  // Nest cierra el batcher y detiene el consumidor antes de liberar el proceso.
  app.enableShutdownHooks();

  const port = resolveHttpPort(process.env.PORT, bootstrapLogger);
  await app.listen(port);

  bootstrapLogger.log(
    `Servidor disponible en http://localhost:${port}; eventos en /api/orders/events`,
  );
}

void bootstrap().catch((error: unknown) => {
  const logger = new Logger('Bootstrap');
  const detail =
    error instanceof Error ? (error.stack ?? error.message) : String(error);

  logger.error(`No fue posible iniciar el servidor: ${detail}`);
  process.exit(1);
});