import type { BatchOptions } from '../domain/model/batch-options';
import {
  DEFAULT_BATCH_CAPACITY,
  DEFAULT_BATCH_FLUSH_INTERVAL_MS,
  DEFAULT_BATCH_MAX_SIZE,
  createBatchOptions,
} from '../domain/model/batch-options';
import type { KafkaConnectionSettings } from '../domain/model/kafka-connection-settings';
import {
  DEFAULT_KAFKA_BROKERS,
  DEFAULT_KAFKA_CLIENT_ID,
  DEFAULT_KAFKA_GROUP_ID,
  DEFAULT_KAFKA_TOPIC,
  createKafkaConnectionSettings,
} from '../domain/model/kafka-connection-settings';

export interface RuntimeSettings {
  readonly kafka: KafkaConnectionSettings;
  readonly batch: BatchOptions;
  readonly port: number;
}

export type RuntimeEnvironment = Readonly<
  Record<string, string | undefined>
>;

export const DEFAULT_HTTP_PORT = 3_000;

export class RuntimeSettingsError extends Error {
  readonly variable: string;

  constructor(variable: string, detail: string) {
    super(`Configuración inválida en ${variable}: ${detail}`);
    this.name = 'RuntimeSettingsError';
    this.variable = variable;
  }
}

function readText(
  environment: RuntimeEnvironment,
  name: string,
  fallback: string,
): string {
  const raw = environment[name];
  if (raw === undefined || raw.trim().length === 0) {
    return fallback;
  }
  return raw.trim();
}

function readInteger(
  environment: RuntimeEnvironment,
  name: string,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  const raw = environment[name];
  if (raw === undefined || raw.trim().length === 0) {
    return fallback;
  }

  const normalized = raw.trim();
  if (!/^-?\d+$/.test(normalized)) {
    throw new RuntimeSettingsError(name, 'se esperaba un número entero');
  }

  const value = Number(normalized);
  if (
    !Number.isSafeInteger(value) ||
    value < minimum ||
    value > maximum
  ) {
    throw new RuntimeSettingsError(
      name,
      `se esperaba un valor entre ${minimum} y ${maximum}`,
    );
  }

  return value;
}

/**
 * Construye la conexión Kafka a partir de variables de entorno. Los valores
 * ausentes usan los valores por defecto del dominio; las relaciones entre
 * valores se validan en la fábrica del dominio.
 */
export function readKafkaConnectionSettings(
  environment: RuntimeEnvironment = process.env,
): KafkaConnectionSettings {
  return createKafkaConnectionSettings({
    brokers: readText(
      environment,
      'KAFKA_BROKERS',
      DEFAULT_KAFKA_BROKERS.join(','),
    ),
    clientId: readText(
      environment,
      'KAFKA_CLIENT_ID',
      DEFAULT_KAFKA_CLIENT_ID,
    ),
    groupId: readText(
      environment,
      'KAFKA_GROUP_ID',
      DEFAULT_KAFKA_GROUP_ID,
    ),
    topic: readText(environment, 'KAFKA_TOPIC', DEFAULT_KAFKA_TOPIC),
  });
}

/**
 * Construye las opciones del batcher a partir de variables de entorno con
 * límites acotados para evitar memoria sin control.
 */
export function readBatchOptions(
  environment: RuntimeEnvironment = process.env,
): BatchOptions {
  return createBatchOptions({
    capacity: readInteger(
      environment,
      'BATCH_CAPACITY',
      DEFAULT_BATCH_CAPACITY,
      1,
      1_000_000,
    ),
    maxSize: readInteger(
      environment,
      'BATCH_MAX_SIZE',
      DEFAULT_BATCH_MAX_SIZE,
      1,
      1_000_000,
    ),
    flushIntervalMs: readInteger(
      environment,
      'BATCH_FLUSH_INTERVAL_MS',
      DEFAULT_BATCH_FLUSH_INTERVAL_MS,
      1,
      3_600_000,
    ),
  });
}

/**
 * Lee la configuración una sola vez durante el arranque y la expone a los
 * adaptadores ya validada.
 */
export function loadRuntimeSettings(
  environment: RuntimeEnvironment = process.env,
): RuntimeSettings {
  const kafka = readKafkaConnectionSettings(environment);
  const batch = readBatchOptions(environment);
  const port = readInteger(
    environment,
    'PORT',
    DEFAULT_HTTP_PORT,
    1,
    65_535,
  );

  return { kafka, batch, port };
}

export const readRuntimeSettings = loadRuntimeSettings;
export const resolveRuntimeSettings = loadRuntimeSettings;
export const getRuntimeSettings = loadRuntimeSettings;