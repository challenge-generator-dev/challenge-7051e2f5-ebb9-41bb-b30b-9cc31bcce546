import {
  Kafka,
  logLevel,
  type Message,
  type Producer,
  type ProducerRecord,
  type RecordMetadata,
} from 'kafkajs';

import type { KafkaConnectionSettings } from '../../domain/model/kafka-connection-settings';
import type { OrderEvent } from '../../domain/model/order-event';

type ProducerMessageInput = {
  readonly key?: string | null;
  readonly value: string;
  readonly headers?: Record<string, string>;
};

type ProducerRecordInput = {
  readonly topic: string;
  readonly messages: ProducerMessageInput[];
  readonly acks?: number;
  readonly timeout?: number;
};

type PublishObjectInput = {
  readonly topic?: string;
  readonly key?: string | null;
  readonly value?: string;
  readonly event?: OrderEvent;
};

type ProducerSendInput = ProducerRecord | ProducerRecordInput;

/**
 * Adaptador de salida basado en KafkaJS. La conexión es perezosa: el primer
 * envío abre el productor y las llamadas concurrentes comparten la misma
 * promesa de conexión para no crear productores duplicados.
 *
 * El productor se configura como idempotente y con `acks=-1` (ALL), de modo
 * que un envío solo se considera aceptado cuando todas las réplicas en
 * sincronía lo confirmaron. `maxInFlightRequests=1` preserva el orden por
 * partición durante los reintentos del cliente.
 */
export class KafkajsProducerClient {
  // Valor numérico equivalente a Acks.ALL (-1) de KafkaJS. Se usa un literal
  // para no depender de exports que la versión declarada no expone.
  private static readonly ACKS_ALL = -1;

  private readonly kafka: Kafka;
  private producer: Producer | null = null;
  private connection: Promise<Producer> | null = null;
  private lastMetadata: readonly RecordMetadata[] = [];

  constructor(private readonly settings: KafkaConnectionSettings) {
    if (!settings || !Array.isArray(settings.brokers)) {
      throw new TypeError('KafkajsProducerClient requiere KafkaConnectionSettings');
    }

    const brokers = settings.brokers
      .map((broker) => broker.trim())
      .filter((broker) => broker.length > 0);

    if (brokers.length === 0) {
      throw new Error('KafkajsProducerClient requiere al menos un broker');
    }

    this.kafka = new Kafka({
      clientId: settings.clientId,
      brokers,
      logLevel: logLevel.WARN,
      retry: { retries: 5 },
    });
  }

  get lastSendMetadata(): readonly RecordMetadata[] {
    return this.lastMetadata;
  }

  async connect(): Promise<void> {
    await this.ensureProducer();
  }

  async send(
    recordOrTopic: ProducerSendInput | string,
    key?: string,
    value?: string,
  ): Promise<void> {
    const record = this.toProducerRecord(recordOrTopic, key, value);
    const producer = await this.ensureProducer();

    const payload: ProducerRecord = {
      topic: record.topic,
      messages: record.messages,
      timeout: record.timeout,
      acks: KafkajsProducerClient.ACKS_ALL,
    };

    const metadata = await producer.send(payload);

    this.lastMetadata = metadata;
  }

  async sendMessage(
    target: string | ProducerSendInput | PublishObjectInput | OrderEvent,
    key?: string,
    value?: string,
  ): Promise<void> {
    if (typeof target === 'string') {
      await this.send(target, key, value);
      return;
    }

    await this.send(this.toProducerRecord(target, key, value));
  }

  async disconnect(): Promise<void> {
    const pending = this.connection;
    this.connection = null;

    const active =
      this.producer ??
      (pending ? await pending.catch(() => null as Producer | null) : null);

    this.producer = null;
    this.lastMetadata = [];

    if (active) {
      await active.disconnect();
    }
  }

  async closeProducer(): Promise<void> {
    await this.disconnect();
  }

  private async ensureProducer(): Promise<Producer> {
    if (this.producer) {
      return this.producer;
    }

    if (!this.connection) {
      this.connection = this.openProducer();
    }

    try {
      this.producer = await this.connection;
      return this.producer;
    } catch (error) {
      this.connection = null;
      throw error;
    }
  }

  private async openProducer(): Promise<Producer> {
    const producer = this.kafka.producer({
      idempotent: true,
      maxInFlightRequests: 1,
      allowAutoTopicCreation: false,
      retry: { retries: 5 },
    });

    await producer.connect();
    return producer;
  }

  private toProducerRecord(
    input: ProducerSendInput | PublishObjectInput | OrderEvent | string,
    key?: string,
    value?: string,
  ): ProducerRecordInput {
    if (typeof input === 'string') {
      return {
        topic: input,
        messages: [
          {
            key: key ?? null,
            value: value ?? '',
          },
        ],
      };
    }

    if (this.isProducerRecord(input)) {
      const messages: readonly Message[] = input.messages;

      return {
        topic: input.topic,
        messages: messages.map((message) => ({
          key: this.toText(message.key),
          value: this.toText(message.value) ?? '',
          headers: this.toHeaders(message.headers),
        })),
        timeout: input.timeout,
      };
    }

    const publishInput = input as PublishObjectInput;
    const event =
      publishInput.event ??
      (this.isOrderEvent(input) ? (input as OrderEvent) : undefined);

    const topic = publishInput.topic ?? this.settings.topic;
    if (!topic || topic.trim().length === 0) {
      throw new Error('El envío requiere un topic configurado');
    }

    const messageKey =
      publishInput.key ?? key ?? (event ? event.orderId : null);
    const messageValue =
      publishInput.value ??
      value ??
      (event ? JSON.stringify(event) : undefined);

    if (messageValue === undefined) {
      throw new Error('El envío requiere un valor serializado');
    }

    return {
      topic,
      messages: [{ key: messageKey, value: messageValue }],
    };
  }

  /**
   * KafkaJS admite claves y valores como Buffer o string; el contrato interno
   * trabaja solo con string, así que normalizamos aquí en la frontera.
   */
  private toText(value: string | Buffer | null | undefined): string | null {
    if (value === undefined || value === null) {
      return null;
    }

    return Buffer.isBuffer(value) ? value.toString('utf8') : value;
  }

  private toHeaders(
    headers: Record<string, unknown> | undefined,
  ): Record<string, string> | undefined {
    if (!headers) {
      return undefined;
    }

    const result: Record<string, string> = {};

    for (const [name, raw] of Object.entries(headers)) {
      const candidate = Array.isArray(raw) ? raw[0] : raw;

      if (candidate === undefined || candidate === null) {
        continue;
      }

      result[name] = Buffer.isBuffer(candidate)
        ? candidate.toString('utf8')
        : String(candidate);
    }

    return result;
  }

  private isProducerRecord(value: unknown): value is ProducerSendInput {
    return (
      typeof value === 'object' &&
      value !== null &&
      typeof (value as ProducerRecordInput).topic === 'string' &&
      Array.isArray((value as ProducerRecordInput).messages)
    );
  }

  private isOrderEvent(value: unknown): value is OrderEvent {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      typeof candidate.eventId === 'string' &&
      typeof candidate.orderId === 'string' &&
      typeof candidate.status === 'string' &&
      typeof candidate.occurredAt === 'string'
    );
  }
}

export { KafkajsProducerClient as KafkaJsProducerClient };
export default KafkajsProducerClient;