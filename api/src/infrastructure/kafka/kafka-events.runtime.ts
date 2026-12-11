import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  Optional,
} from '@nestjs/common';
import { OrderEventBatcher } from '../../application/order-event-batcher';
import type { OrderEvent } from '../../domain/model/order-event';
import {
  ORDER_EVENT_RECEIVER,
  type OrderEventReceiver,
} from '../../domain/ports/order-event-receiver.port';
import { KafkaOrderEventsGateway } from './kafka-order-events.gateway';

/**
 * Orquesta el ciclo de vida de la ingesta: primero se habilita el batcher y
 * después se arranca el consumidor. El flag de arranque evita suscripciones o
 * timers duplicados si NestJS invoca el hook más de una vez.
 */
@Injectable()
export class KafkaEventsRuntime
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly logger = new Logger(KafkaEventsRuntime.name);
  private started = false;
  private starting: Promise<void> | null = null;

  constructor(
    @Optional() private readonly batcher?: OrderEventBatcher,
    @Optional() private readonly gateway?: KafkaOrderEventsGateway,
    @Optional()
    @Inject(ORDER_EVENT_RECEIVER)
    private readonly receiver?: OrderEventReceiver,
    ..._extra: unknown[]
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (this.started) {
      return;
    }

    if (this.starting) {
      return this.starting;
    }

    this.starting = this.startPipeline();

    try {
      await this.starting;
      this.started = true;
    } finally {
      this.starting = null;
    }
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.starting) {
      try {
        await this.starting;
      } catch {
        // El arranque ya registró el error; el apagado debe continuar.
      }
    }

    if (!this.started) {
      return;
    }

    this.started = false;

    if (this.gateway) {
      try {
        await this.gateway.closeConnections();
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Kafka gateway close reported: ${detail}`);
      }
    }

    if (this.batcher) {
      try {
        await this.batcher.stop();
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Batcher stop reported: ${detail}`);
      }
    }
  }

  private async startPipeline(): Promise<void> {
    if (this.batcher) {
      try {
        this.batcher.start();
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        this.logger.error(`Batcher could not be started: ${detail}`);
      }
    }

    const receiver = this.resolveReceiver();

    if (!this.gateway || !receiver) {
      this.logger.warn(
        'Kafka consumer was not started because the gateway or receiver provider is missing',
      );
      return;
    }

    try {
      await this.gateway.startConsumer(receiver);
      this.logger.log('Kafka consumer started with explicit offset confirmation');
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      this.logger.error(`Kafka consumer could not be started: ${detail}`);
    }
  }

  /**
   * Si el módulo no expuso un receptor dedicado, el batcher actúa como
   * receptor: encolar es exactamente la operación de entrada del flujo.
   */
  private resolveReceiver(): OrderEventReceiver | undefined {
    if (this.receiver) {
      return this.receiver;
    }

    const batcher = this.batcher;
    if (!batcher) {
      return undefined;
    }

    return {
      receive: async (event: OrderEvent): Promise<void> => {
        await batcher.enqueue(event);
      },
    };
  }
}

export default KafkaEventsRuntime;