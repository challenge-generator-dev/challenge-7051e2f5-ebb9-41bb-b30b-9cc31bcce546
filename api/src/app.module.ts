import { Module, type Provider } from '@nestjs/common';

import { BatchingOrderEventReceiver } from './application/batching-order-event-receiver';
import { OrderEventBatcher } from './application/order-event-batcher';
import { OrderEventBroadcaster } from './application/order-event-broadcaster';
import {
  loadRuntimeSettings,
  type RuntimeSettings,
} from './config/runtime-settings';
import type { BatchOptions } from './domain/model/batch-options';
import type { KafkaConnectionSettings } from './domain/model/kafka-connection-settings';
import type { KafkaProducerRecord } from './domain/ports/kafka-producer-client.port';
import type { KafkaProducerClient } from './domain/ports/kafka-producer-client.port';
import {
  ORDER_EVENT_RECEIVER,
  type OrderEventReceiver,
} from './domain/ports/order-event-receiver.port';
import { OrdersEventsController } from './infrastructure/http/orders-events.controller';
import { BroadcastingOrderBatchSink } from './infrastructure/kafka/broadcasting-order-batch-sink';
import { KafkaEventsRuntime } from './infrastructure/kafka/kafka-events.runtime';
import { KafkaOrderEventsGateway } from './infrastructure/kafka/kafka-order-events.gateway';
import { KafkajsConsumerClient } from './infrastructure/kafka/kafkajs-consumer-client';
import { KafkajsProducerClient } from './infrastructure/kafka/kafkajs-producer-client';

export const RUNTIME_SETTINGS = Symbol('RUNTIME_SETTINGS');
export const KAFKA_CONNECTION_SETTINGS = Symbol(
  'KAFKA_CONNECTION_SETTINGS',
);
export const BATCH_OPTIONS = Symbol('BATCH_OPTIONS');

/**
 * Adapta el cliente productor de KafkaJS al puerto de dominio. El puerto
 * recibe un registro ya resuelto (topic, key, value) y el cliente concreto
 * lo envía mediante su API de mensaje individual; la traducción vive aquí,
 * en la composición, para que ni el dominio ni la aplicación conozcan KafkaJS.
 */
function toProducerPort(producer: KafkajsProducerClient): KafkaProducerClient {
  return {
    send: (record: KafkaProducerRecord): Promise<void> =>
      producer.sendMessage({
        topic: record.topic,
        key: record.key,
        value: record.value,
      }),
  };
}

/**
 * Composition root: las fábricas solo construyen y conectan los adaptadores.
 * La configuración se lee una única vez del entorno y luego se reparte
 * por inyección. El arranque del consumidor y del batcher queda a cargo
 * del runtime para que el ciclo de vida se ejecute tras resolver el grafo.
 */
const applicationProviders: Provider[] = [
  {
    provide: RUNTIME_SETTINGS,
    useFactory: (): RuntimeSettings => loadRuntimeSettings(process.env),
  },
  {
    provide: KAFKA_CONNECTION_SETTINGS,
    useFactory: (runtime: RuntimeSettings): KafkaConnectionSettings =>
      runtime.kafka,
    inject: [RUNTIME_SETTINGS],
  },
  {
    provide: BATCH_OPTIONS,
    useFactory: (runtime: RuntimeSettings): BatchOptions => runtime.batch,
    inject: [RUNTIME_SETTINGS],
  },
  {
    provide: OrderEventBroadcaster,
    useFactory: (): OrderEventBroadcaster => new OrderEventBroadcaster(),
  },
  {
    provide: BroadcastingOrderBatchSink,
    useFactory: (
      broadcaster: OrderEventBroadcaster,
    ): BroadcastingOrderBatchSink =>
      new BroadcastingOrderBatchSink(broadcaster),
    inject: [OrderEventBroadcaster],
  },
  {
    provide: OrderEventBatcher,
    useFactory: (
      sink: BroadcastingOrderBatchSink,
      options: BatchOptions,
    ): OrderEventBatcher => new OrderEventBatcher(sink, options),
    inject: [BroadcastingOrderBatchSink, BATCH_OPTIONS],
  },
  {
    provide: BatchingOrderEventReceiver,
    useFactory: (
      batcher: OrderEventBatcher,
    ): BatchingOrderEventReceiver =>
      new BatchingOrderEventReceiver(batcher),
    inject: [OrderEventBatcher],
  },
  {
    provide: ORDER_EVENT_RECEIVER,
    useExisting: BatchingOrderEventReceiver,
  },
  {
    provide: KafkajsProducerClient,
    useFactory: (
      settings: KafkaConnectionSettings,
    ): KafkajsProducerClient => new KafkajsProducerClient(settings),
    inject: [KAFKA_CONNECTION_SETTINGS],
  },
  {
    provide: KafkajsConsumerClient,
    useFactory: (
      settings: KafkaConnectionSettings,
    ): KafkajsConsumerClient => new KafkajsConsumerClient(settings),
    inject: [KAFKA_CONNECTION_SETTINGS],
  },
  {
    provide: KafkaOrderEventsGateway,
    useFactory: (
      producer: KafkajsProducerClient,
      consumer: KafkajsConsumerClient,
      settings: KafkaConnectionSettings,
    ): KafkaOrderEventsGateway =>
      new KafkaOrderEventsGateway(
        toProducerPort(producer),
        consumer,
        settings,
      ),
    inject: [
      KafkajsProducerClient,
      KafkajsConsumerClient,
      KAFKA_CONNECTION_SETTINGS,
    ],
  },
  {
    provide: KafkaEventsRuntime,
    useFactory: (
      batcher: OrderEventBatcher,
      gateway: KafkaOrderEventsGateway,
      receiver: OrderEventReceiver,
    ): KafkaEventsRuntime =>
      new KafkaEventsRuntime(batcher, gateway, receiver),
    inject: [
      OrderEventBatcher,
      KafkaOrderEventsGateway,
      ORDER_EVENT_RECEIVER,
    ],
  },
];

@Module({
  controllers: [OrdersEventsController],
  providers: applicationProviders,
})
export class AppModule {}