import {
  KafkaOrderEventsGateway,
  RetriableOrderEventDeliveryError,
} from '../infrastructure/kafka/kafka-order-events.gateway';
import type { KafkaConnectionSettings } from '../domain/model/kafka-connection-settings';
import type { KafkaConsumedRecord } from '../domain/model/kafka-consumed-record';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventReceiver } from '../domain/ports/order-event-receiver.port';
import type { KafkaConsumerClient } from '../domain/ports/kafka-consumer-client.port';
import type { KafkaProducerClient } from '../domain/ports/kafka-producer-client.port';

const settings: KafkaConnectionSettings = {
  brokers: ['localhost:9092'],
  clientId: 'orders-api',
  groupId: 'orders-stream',
  topic: 'orders.events',
};

const validEvent: OrderEvent = {
  eventId: 'evt-1',
  orderId: 'o-1',
  status: 'EN_PREPARACION',
  occurredAt: '2026-01-01T10:00:00.000Z',
};

class InMemoryProducer {
  readonly sent: Array<{ topic: string; key: string; value: string }> = [];
  errorToThrow: Error | null = null;

  async send(record: {
    topic: string;
    key: string;
    value: string;
  }): Promise<void> {
    if (this.errorToThrow !== null) {
      throw this.errorToThrow;
    }
    this.sent.push(record);
  }
}

class InMemoryConsumer {
  private handler:
    | ((record: KafkaConsumedRecord) => Promise<void>)
    | null = null;
  readonly subscriptions: KafkaConnectionSettings[] = [];
  readonly commits: KafkaConsumedRecord[] = [];

  async subscribe(
    consumerSettings: KafkaConnectionSettings,
    handler: (record: KafkaConsumedRecord) => Promise<void>,
  ): Promise<void> {
    this.subscriptions.push(consumerSettings);
    this.handler = handler;
  }

  async commit(record: KafkaConsumedRecord): Promise<void> {
    this.commits.push(record);
  }

  async deliver(record: KafkaConsumedRecord): Promise<void> {
    if (this.handler === null) {
      throw new Error('El consumidor no tiene un manejador suscrito.');
    }
    await this.handler(record);
  }
}

class RecordingReceiver implements OrderEventReceiver {
  readonly events: OrderEvent[] = [];
  errorToThrow: Error | null = null;

  async receive(event: OrderEvent): Promise<void> {
    if (this.errorToThrow !== null) {
      throw this.errorToThrow;
    }
    this.events.push(event);
  }
}

function buildGateway(
  producer: InMemoryProducer,
  consumer: InMemoryConsumer,
): KafkaOrderEventsGateway {
  return new KafkaOrderEventsGateway(
    producer as unknown as KafkaProducerClient,
    consumer as unknown as KafkaConsumerClient,
    settings,
  );
}

function recordWith(overrides: Partial<KafkaConsumedRecord>): KafkaConsumedRecord {
  return {
    topic: settings.topic,
    partition: 0,
    offset: '41',
    key: validEvent.orderId,
    value: JSON.stringify(validEvent),
    timestamp: '2026-01-01T10:00:00.100Z',
    ...overrides,
  };
}

describe('KafkaOrderEventsGateway', () => {
  it('publica y consume un evento de orden en el topic configurado', async () => {
    const producer = new InMemoryProducer();
    const consumer = new InMemoryConsumer();
    const receiver = new RecordingReceiver();
    const gateway = buildGateway(producer, consumer);

    await gateway.publish(validEvent);

    expect(producer.sent).toHaveLength(1);
    expect(producer.sent[0].topic).toBe(settings.topic);
    expect(producer.sent[0].key).toBe('o-1');
    expect(JSON.parse(producer.sent[0].value)).toEqual(validEvent);

    await gateway.startConsumer(receiver);
    expect(consumer.subscriptions).toEqual([settings]);

    await consumer.deliver(recordWith({ offset: '41' }));

    expect(receiver.events).toEqual([validEvent]);
    expect(consumer.commits.map((commit) => commit.offset)).toEqual(['41']);
  });

  it('propaga un fallo del broker sin reportar una publicación exitosa', async () => {
    const producer = new InMemoryProducer();
    const consumer = new InMemoryConsumer();
    const gateway = buildGateway(producer, consumer);
    const brokerError = new Error('El broker no está disponible.');
    producer.errorToThrow = brokerError;

    await expect(gateway.publish(validEvent)).rejects.toBe(brokerError);
    expect(producer.sent).toHaveLength(0);
  });

  it('aísla un registro malformado y continúa con el siguiente', async () => {
    const producer = new InMemoryProducer();
    const consumer = new InMemoryConsumer();
    const receiver = new RecordingReceiver();
    const gateway = buildGateway(producer, consumer);
    const errorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    try {
      await gateway.startConsumer(receiver);

      await consumer.deliver(
        recordWith({ offset: '41', value: '{json inválido' }),
      );
      await consumer.deliver(recordWith({ offset: '42' }));

      expect(receiver.events).toEqual([validEvent]);
      expect(consumer.commits.map((commit) => commit.offset)).toEqual(['42']);
      expect(errorSpy).toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it('no confirma el offset cuando falla el receptor de aplicación', async () => {
    const producer = new InMemoryProducer();
    const consumer = new InMemoryConsumer();
    const receiver = new RecordingReceiver();
    const gateway = buildGateway(producer, consumer);
    receiver.errorToThrow = new Error('El receptor no pudo procesar el evento.');

    await gateway.startConsumer(receiver);

    const delivery = consumer.deliver(recordWith({ offset: '41' }));
    await expect(delivery).rejects.toBeInstanceOf(
      RetriableOrderEventDeliveryError,
    );
    await expect(delivery).rejects.toMatchObject({ retriable: true });

    expect(receiver.events).toHaveLength(0);
    expect(consumer.commits).toHaveLength(0);
  });
});