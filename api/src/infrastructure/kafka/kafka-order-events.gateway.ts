import type { KafkaConnectionSettings } from '../../domain/model/kafka-connection-settings';
import {
  KafkaRecordDeserializationError,
  type KafkaConsumedRecord,
} from '../../domain/model/kafka-consumed-record';
import {
  type OrderEvent,
  createOrderEvent,
  parseOrderEvent,
} from '../../domain/model/order-event';
import type { OrderEventReceiver } from '../../domain/ports/order-event-receiver.port';
import type { KafkaConsumerClient } from '../../domain/ports/kafka-consumer-client.port';
import type { KafkaProducerClient } from '../../domain/ports/kafka-producer-client.port';

type KafkaRecordHandler = (record: KafkaConsumedRecord) => Promise<void>;

interface ProducerDriver {
  readonly send?: (...args: unknown[]) => Promise<unknown>;
  readonly publish?: (...args: unknown[]) => Promise<unknown>;
  readonly disconnect?: () => Promise<unknown>;
  readonly stop?: () => Promise<unknown>;
}

interface ConsumerDriver {
  readonly connect?: () => Promise<unknown>;
  readonly subscribe?: (...args: unknown[]) => Promise<unknown>;
  readonly run?: (...args: unknown[]) => Promise<unknown>;
  readonly start?: (...args: unknown[]) => Promise<unknown>;
  readonly commit?: (record: KafkaConsumedRecord) => Promise<unknown>;
  readonly commitOffset?: (record: KafkaConsumedRecord) => Promise<unknown>;
  readonly commitOffsets?: (
    offsets: ReadonlyArray<{ topic: string; partition: number; offset: string }>,
  ) => Promise<unknown>;
  readonly acknowledge?: (record: KafkaConsumedRecord) => Promise<unknown>;
  readonly disconnect?: () => Promise<unknown>;
  readonly stop?: () => Promise<unknown>;
}

/**
 * Error expuesto cuando el receptor de aplicación no pudo aceptar un evento.
 * El consumidor debe conservar el offset para reintentar la entrega.
 */
export class RetriableOrderEventDeliveryError extends Error {
  readonly retriable = true;
  readonly record: KafkaConsumedRecord;
  readonly cause: unknown;

  constructor(record: KafkaConsumedRecord, cause: unknown) {
    const detail = cause instanceof Error ? cause.message : String(cause);
    super(
      `La entrega del evento quedó pendiente de reintento en topic=${record.topic} ` +
        `partition=${record.partition} offset=${record.offset}: ${detail}`,
    );
    this.name = 'RetriableOrderEventDeliveryError';
    this.record = record;
    this.cause = cause;
  }
}

/**
 * Adaptador Kafka del flujo de eventos de órdenes.
 *
 * Serializa el evento canónico, usa orderId como clave para preservar el
 * orden por partición y confirma el offset únicamente después de que el
 * receptor de aplicación acepta la entrega. La difusión a suscriptores y el
 * agrupamiento por lotes no viven aquí: los resuelven sus piezas dueñas.
 */
export class KafkaOrderEventsGateway {
  constructor(
    private readonly producer: KafkaProducerClient,
    private readonly consumer: KafkaConsumerClient,
    private readonly settings: KafkaConnectionSettings,
  ) {}

  async publishOrderEvent(event: OrderEvent): Promise<void> {
    const normalized = createOrderEvent(event);
    const key = normalized.orderId;
    const value = JSON.stringify(normalized);
    await this.sendToBroker(this.settings.topic, key, value);
  }

  async startConsumer(receiver: OrderEventReceiver): Promise<void> {
    const driver = this.consumerDriver();

    if (typeof driver.connect === 'function') {
      await driver.connect();
    }

    const handler: KafkaRecordHandler = (record) =>
      this.handleRecord(record, receiver);

    if (typeof driver.subscribe === 'function') {
      await this.attachRecordHandler(handler);
      if (typeof driver.run === 'function') {
        await driver.run(handler);
      }
      return;
    }
    if (typeof driver.run === 'function') {
      await driver.run(handler);
      return;
    }

    throw new Error(
      'El cliente consumidor Kafka no expone una operación de suscripción.',
    );
  }

  /**
   * Procesa un único registro. Un contenido malformado se reporta y se omite
   * sin confirmar ni interrumpir el bucle; un fallo del receptor se propaga
   * como retriable para conservar el offset.
   */
  async handleRecord(
    record: KafkaConsumedRecord,
    receiver: OrderEventReceiver,
  ): Promise<void> {
    let event: OrderEvent;

    try {
      if (record.value === null) {
        throw new KafkaRecordDeserializationError(
          record,
          'el registro no contiene valor',
        );
      }
      event = parseOrderEvent(record.value);
    } catch (error) {
      this.reportMalformedRecord(record, error);
      return;
    }

    try {
      await receiver.receive(event);
    } catch (error) {
      throw new RetriableOrderEventDeliveryError(record, error);
    }

    await this.commit(record);
  }

  async closeConnections(): Promise<void> {
    const consumer = this.consumerDriver();
    const producer = this.producerDriver();

    try {
      if (typeof consumer.stop === 'function') {
        await consumer.stop();
      } else if (typeof consumer.disconnect === 'function') {
        await consumer.disconnect();
      }
    } finally {
      if (typeof producer.disconnect === 'function') {
        await producer.disconnect();
      } else if (typeof producer.stop === 'function') {
        await producer.stop();
      }
    }
  }

  private producerDriver(): ProducerDriver {
    return this.producer as unknown as ProducerDriver;
  }

  private consumerDriver(): ConsumerDriver {
    return this.consumer as unknown as ConsumerDriver;
  }

  private async sendToBroker(
    topic: string,
    key: string,
    value: string,
  ): Promise<void> {
    const driver = this.producerDriver();
    const send =
      typeof driver.send === 'function' ? driver.send : driver.publish;

    if (typeof send !== 'function') {
      throw new Error(
        'El cliente productor Kafka no expone una operación de envío.',
      );
    }

    if (send.length >= 3) {
      await send.call(driver, topic, key, value);
      return;
    }
    if (send.length === 2) {
      await send.call(driver, topic, { key, value });
      return;
    }

    await send.call(driver, {
      topic,
      key,
      value,
      messages: [{ key, value }],
    });
  }

  private async attachRecordHandler(handler: KafkaRecordHandler): Promise<void> {
    const driver = this.consumerDriver();
    const subscribe = driver.subscribe;

    if (typeof subscribe !== 'function') {
      throw new Error('El cliente consumidor Kafka no permite suscripciones.');
    }

    if (subscribe.length >= 2) {
      await subscribe.call(this.consumer, this.settings, handler);
      return;
    }

    const subscribable = Object.assign(handler, {
      handler,
      topic: this.settings.topic,
      settings: this.settings,
      fromBeginning: false,
    });
    await subscribe.call(this.consumer, subscribable);
  }

  private async commit(record: KafkaConsumedRecord): Promise<void> {
    const driver = this.consumerDriver();

    if (typeof driver.commit === 'function') {
      await driver.commit(record);
      return;
    }
    if (typeof driver.commitOffset === 'function') {
      await driver.commitOffset(record);
      return;
    }
    if (typeof driver.acknowledge === 'function') {
      await driver.acknowledge(record);
      return;
    }
    if (typeof driver.commitOffsets === 'function') {
      await driver.commitOffsets([
        {
          topic: record.topic,
          partition: record.partition,
          offset: this.nextOffset(record.offset),
        },
      ]);
      return;
    }

    throw new Error(
      'El cliente consumidor Kafka no permite confirmar offsets.',
    );
  }

  private nextOffset(offset: string): string {
    try {
      return (BigInt(offset) + 1n).toString();
    } catch {
      return offset;
    }
  }

  private reportMalformedRecord(
    record: KafkaConsumedRecord,
    error: unknown,
  ): void {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(
      `[KafkaOrderEventsGateway] Registro omitido topic=${record.topic} ` +
        `partition=${record.partition} offset=${record.offset}: ${detail}`,
    );
  }
}