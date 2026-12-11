/**
 * Configuración necesaria para crear el cliente Kafka y su consumidor. Los
 * tiempos se expresan en milisegundos y son opcionales para permitir que un
 * adaptador use los valores predeterminados del cliente cuando no se indiquen.
 */
export interface KafkaConnectionSettings {
  readonly brokers: string[];
  readonly clientId: string;
  readonly groupId: string;
  readonly topic: string;
  readonly sessionTimeoutMs?: number;
  readonly heartbeatIntervalMs?: number;
}

export interface KafkaConnectionSettingsInput {
  readonly brokers: string | readonly string[];
  readonly clientId: string;
  readonly groupId: string;
  readonly topic: string;
  readonly sessionTimeoutMs?: number;
  readonly heartbeatIntervalMs?: number;
}

export const DEFAULT_KAFKA_BROKERS: readonly string[] = ['localhost:9092'];
export const DEFAULT_KAFKA_CLIENT_ID = 'order-events-api';
export const DEFAULT_KAFKA_GROUP_ID = 'order-events-api';
export const DEFAULT_KAFKA_TOPIC = 'order-events';
export const DEFAULT_KAFKA_SESSION_TIMEOUT_MS = 30_000;
export const DEFAULT_KAFKA_HEARTBEAT_INTERVAL_MS = 3_000;

function requiredText(value: string, field: string): string {
  const normalized = value.trim();
  if (normalized.length === 0) {
    throw new Error(`La configuración Kafka ${field} no puede estar vacía`);
  }
  return normalized;
}

function positiveInteger(value: number, field: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`La configuración Kafka ${field} debe ser un entero positivo`);
  }
  return value;
}

function normalizeBrokers(brokers: string | readonly string[]): string[] {
  const values = typeof brokers === 'string' ? brokers.split(',') : brokers;
  const normalized = values
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  const unique = [...new Set(normalized)];
  if (unique.length === 0) {
    throw new Error('La configuración Kafka brokers debe contener al menos un broker');
  }

  return unique;
}

/**
 * Construye una configuración consistente y evita valores de sesión que Kafka
 * rechazaría, como un heartbeat igual o superior al tiempo de sesión.
 */
export function createKafkaConnectionSettings(
  input: KafkaConnectionSettingsInput,
): KafkaConnectionSettings {
  const sessionTimeoutMs = positiveInteger(
    input.sessionTimeoutMs ?? DEFAULT_KAFKA_SESSION_TIMEOUT_MS,
    'sessionTimeoutMs',
  );
  const heartbeatIntervalMs = positiveInteger(
    input.heartbeatIntervalMs ?? DEFAULT_KAFKA_HEARTBEAT_INTERVAL_MS,
    'heartbeatIntervalMs',
  );

  if (heartbeatIntervalMs >= sessionTimeoutMs) {
    throw new Error(
      'La configuración Kafka heartbeatIntervalMs debe ser menor que sessionTimeoutMs',
    );
  }

  return {
    brokers: normalizeBrokers(input.brokers),
    clientId: requiredText(input.clientId, 'clientId'),
    groupId: requiredText(input.groupId, 'groupId'),
    topic: requiredText(input.topic, 'topic'),
    sessionTimeoutMs,
    heartbeatIntervalMs,
  };
}