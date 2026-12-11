import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { Consumer, EachMessagePayload, Kafka, logLevel } from 'kafkajs';
import type { KafkaConnectionSettings } from '../../domain/model/kafka-connection-settings';
import type { KafkaConsumedRecord } from '../../domain/model/kafka-consumed-record';
import type { KafkaConsumerClient } from '../../domain/ports/kafka-consumer-client.port';

/**
 * Token opcional para inyectar la configuración desde el módulo. Si no se
 * entrega, el adaptador lee las variables de entorno del servidor.
 */
export const KAFKA_CONSUMER_SETTINGS = Symbol('KAFKA_CONSUMER_SETTINGS');

export type KafkajsRecordHandler = (record: KafkaConsumedRecord) => Promise<void>;

interface CommitTarget {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
}

interface SubscriptionTarget {
  readonly topic: string;
  readonly fromBeginning: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCommitTarget(value: unknown): value is CommitTarget {
  return (
    isRecord(value) &&
    typeof value.topic === 'string' &&
    typeof value.partition === 'number' &&
    typeof value.offset === 'string'
  );
}

function readEnv(name: string, fallback: string): string {
  const raw = process.env[name];
  return raw !== undefined && raw.trim().length > 0 ? raw.trim() : fallback;
}

function readSettingsFromEnvironment(): KafkaConnectionSettings {
  const brokers = readEnv('KAFKA_BROKERS', 'localhost:9092')
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return {
    brokers: brokers.length > 0 ? brokers : ['localhost:9092'],
    clientId: readEnv('KAFKA_CLIENT_ID', 'order-events-api'),
    groupId: readEnv('KAFKA_GROUP_ID', 'order-events-api-group'),
    topic: readEnv('KAFKA_TOPIC', 'order-events'),
  };
}

/**
 * Normaliza la configuración entregada por el módulo, ya sea directa o dentro
 * del objeto de runtime. Si no es válida, se recurre al entorno.
 */
function normalizeSettings(input: unknown): KafkaConnectionSettings {
  const candidate = isRecord(input) && 'kafka' in input ? input.kafka : input;

  if (
    isRecord(candidate) &&
    Array.isArray(candidate.brokers) &&
    candidate.brokers.length > 0 &&
    candidate.brokers.every((broker) => typeof broker === 'string') &&
    typeof candidate.clientId === 'string' &&
    typeof candidate.groupId === 'string' &&
    typeof candidate.topic === 'string'
  ) {
    return candidate as unknown as KafkaConnectionSettings;
  }

  return readSettingsFromEnvironment();
}

/**
 * Adaptador de consumo basado en KafkaJS. El runner nunca confirma por su
 * cuenta: autoCommit está deshabilitado y el offset solo avanza cuando el
 * handler del registro terminó correctamente.
 */
@Injectable()
export class KafkajsConsumerClient implements KafkaConsumerClient {
  private readonly logger = new Logger(KafkajsConsumerClient.name);
  private readonly settings: KafkaConnectionSettings;
  private readonly consumer: Consumer;
  private handler: KafkajsRecordHandler | null = null;
  private connected = false;
  private subscribed = false;
  private subscribedTopic: string | null = null;
  private running = false;

  constructor(
    @Optional()
    @Inject(KAFKA_CONSUMER_SETTINGS)
    settings?: KafkaConnectionSettings,
    ..._extra: unknown[]
  ) {
    this.settings = normalizeSettings(settings);

    const kafka = new Kafka({
      clientId: this.settings.clientId,
      brokers: [...this.settings.brokers],
      logLevel: logLevel.WARN,
    });

    this.consumer = kafka.consumer({
      groupId: this.settings.groupId,
      sessionTimeout: this.settings.sessionTimeoutMs ?? 30000,
      heartbeatInterval: this.settings.heartbeatIntervalMs ?? 3000,
    });
  }

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    await this.consumer.connect();
    this.connected = true;
  }

  /**
   * Acepta subscribe(topic), subscribe(handler) o subscribe(topic, handler).
   * Así el puerto no depende del orden en que el gateway inicia el flujo.
   */
  async subscribe(...args: unknown[]): Promise<void> {
    const handler = this.extractHandler(args);
    if (handler) {
      this.handler = handler;
    }

    const subscription = this.extractSubscription(args);
    await this.connect();

    if (this.subscribed && this.subscribedTopic === subscription.topic) {
      return;
    }

    await this.consumer.subscribe({
      topic: subscription.topic,
      fromBeginning: subscription.fromBeginning,
    });

    this.subscribed = true;
    this.subscribedTopic = subscription.topic;
  }

  async run(...args: unknown[]): Promise<void> {
    const handler = this.extractHandler(args);
    if (handler) {
      this.handler = handler;
    }

    if (this.running) {
      return;
    }

    if (!this.handler) {
      throw new Error('El consumidor Kafka no tiene un handler de registros asociado.');
    }

    await this.connect();

    if (!this.subscribed) {
      await this.consumer.subscribe({
        topic: this.settings.topic,
        fromBeginning: false,
      });
      this.subscribed = true;
      this.subscribedTopic = this.settings.topic;
    }

    this.running = true;

    try {
      await this.consumer.run({
        autoCommit: false,
        eachMessage: async (payload: EachMessagePayload): Promise<void> => {
          await this.consumeRecord(payload);
        },
      });
    } catch (error) {
      this.running = false;
      throw error;
    }
  }

  /**
   * Confirma el offset siguiente al registro recibido. KafkaJS interpreta el
   * offset confirmado como la próxima posición a leer.
   */
  async commit(...args: unknown[]): Promise<void> {
    const target = this.extractCommitTarget(args);
    if (!target) {
      return;
    }

    await this.commitOffsets([
      {
        topic: target.topic,
        partition: target.partition,
        offset: this.nextOffset(target.offset),
      },
    ]);
  }

  async commitOffset(...args: unknown[]): Promise<void> {
    await this.commit(...args);
  }

  async acknowledge(...args: unknown[]): Promise<void> {
    await this.commit(...args);
  }

  /**
   * Variante de bajo nivel: recibe offsets ya normalizados (posición a leer),
   * aunque también tolera un registro completo, en cuyo caso confirma el mismo
   * offset que recibió sin calcular el siguiente.
   */
  async commitOffsets(...args: unknown[]): Promise<void> {
    const offsets = this.extractOffsets(args);
    if (offsets.length === 0) {
      return;
    }

    await this.consumer.commitOffsets(
      offsets.map((item) => ({
        topic: item.topic,
        partition: item.partition,
        offset: item.offset,
      })),
    );
  }

  async disconnect(): Promise<void> {
    if (!this.connected) {
      return;
    }

    await this.consumer.disconnect();
    this.connected = false;
    this.running = false;
    this.subscribed = false;
    this.subscribedTopic = null;
  }

  /**
   * Traduce el payload de KafkaJS al registro del dominio, delega en el
   * handler y confirma el offset únicamente si el handler terminó bien.
   */
  private async consumeRecord(payload: EachMessagePayload): Promise<void> {
    const { topic, partition, message } = payload;

    const record: KafkaConsumedRecord = {
      topic,
      partition,
      offset: message.offset,
      key: message.key ? message.key.toString('utf8') : null,
      value: message.value ? message.value.toString('utf8') : null,
      timestamp: message.timestamp,
    };

    if (!this.handler) {
      throw new Error('No hay handler para procesar el registro Kafka.');
    }

    try {
      await this.handler(record);
    } catch (error) {
      this.logger.error(
        `El handler falló en ${topic}[${partition}] offset ${message.offset}; el offset no se confirma.`,
      );
      throw error;
    }

    await this.consumer.commitOffsets([
      {
        topic,
        partition,
        offset: this.nextOffset(message.offset),
      },
    ]);
  }

  private extractHandler(args: unknown[]): KafkajsRecordHandler | null {
    for (let index = args.length - 1; index >= 0; index -= 1) {
      if (typeof args[index] === 'function') {
        return args[index] as KafkajsRecordHandler;
      }
    }
    return null;
  }

  private extractSubscription(args: unknown[]): SubscriptionTarget {
    const topic = args.find(
      (candidate): candidate is string => typeof candidate === 'string' && candidate.trim().length > 0,
    );

    return {
      topic: topic !== undefined ? topic.trim() : this.settings.topic,
      fromBeginning: false,
    };
  }

  private extractCommitTarget(args: unknown[]): CommitTarget | null {
    const candidate = args.find(isCommitTarget);
    if (!candidate) {
      return null;
    }

    return {
      topic: candidate.topic,
      partition: candidate.partition,
      offset: candidate.offset,
    };
  }

  private extractOffsets(args: unknown[]): CommitTarget[] {
    const list = args.find(
      (candidate): candidate is CommitTarget[] =>
        Array.isArray(candidate) && candidate.every(isCommitTarget),
    );
    if (list) {
      return list;
    }

    const single = this.extractCommitTarget(args);
    return single ? [single] : [];
  }

  private nextOffset(offset: string): string {
    return (BigInt(offset) + BigInt(1)).toString();
  }
}