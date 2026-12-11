import { randomUUID } from 'node:crypto';

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  ServiceUnavailableException,
  Sse,
} from '@nestjs/common';
import type { MessageEvent } from '@nestjs/common/interfaces';
import { Observable } from 'rxjs';

import { OrderEventBroadcaster } from '../../application/order-event-broadcaster';
import type { OrderEvent } from '../../domain/model/order-event';
import type { OrderEventSubscriber } from '../../domain/ports/order-event-subscriber.port';
import { KafkaOrderEventsGateway } from '../kafka/kafka-order-events.gateway';
import {
  InvalidPublishOrderEventRequestError,
  parsePublishOrderEventRequest,
} from './publish-order-event.request';
import { createPublishOrderEventResponse } from './publish-order-event.response';

const HEARTBEAT_INTERVAL_MS = 15_000;
const DEFAULT_TOPIC = 'order-events';

/**
 * Adapta el canal de entrega del stream al puerto de suscripción del
 * broadcaster. Cada evento se reenvía al cliente SSE; el cierre marca el
 * canal como inactivo para que el broadcaster deje de entregarle eventos.
 */
function createSubscriberChannel(
  deliver: (event: OrderEvent) => void,
): OrderEventSubscriber {
  let closed = false;

  return {
    get closed(): boolean {
      return closed;
    },
    deliver(event: OrderEvent): void {
      if (closed) {
        return;
      }
      deliver(event);
    },
    close(): void {
      closed = true;
    },
  };
}

@Controller('api/orders')
export class OrdersEventsController {
  private readonly logger = new Logger(OrdersEventsController.name);

  constructor(
    private readonly gateway: KafkaOrderEventsGateway,
    private readonly broadcaster: OrderEventBroadcaster,
  ) {}

  @Post('events')
  @HttpCode(HttpStatus.ACCEPTED)
  async publishOrderEvent(@Body() body: unknown) {
    const request = this.parseRequest(body);
    const eventId = randomUUID();
    const acceptedAt = new Date().toISOString();
    const event: OrderEvent = {
      eventId,
      orderId: request.orderId,
      status: request.status,
      occurredAt: request.occurredAt ?? acceptedAt,
    };

    try {
      await this.gateway.publishOrderEvent(event);
    } catch (error) {
      this.logger.error(
        `No se pudo confirmar el evento ${eventId}: ${this.errorMessage(error)}`,
      );
      throw new ServiceUnavailableException(
        'El broker no aceptó el evento de la orden',
      );
    }

    return createPublishOrderEventResponse({
      eventId,
      orderId: event.orderId,
      topic: this.topic(),
      acceptedAt: new Date().toISOString(),
    });
  }

  @Get('events')
  @Sse()
  streamOrderEvents(): Observable<MessageEvent> {
    return new Observable<MessageEvent>((observer) => {
      const subscriber = createSubscriberChannel((event) => {
        observer.next({
          id: event.eventId,
          data: event,
        });
      });

      let subscriptionId: string;
      try {
        subscriptionId = this.broadcaster.subscribe(subscriber);
      } catch (error) {
        this.logger.error(
          `No se pudo abrir el stream de eventos: ${this.errorMessage(error)}`,
        );
        observer.error(
          new ServiceUnavailableException(
            'El stream de eventos no está disponible',
          ),
        );
        return undefined;
      }

      const heartbeat = setInterval(() => {
        observer.next({
          type: 'heartbeat',
          data: '',
        });
      }, HEARTBEAT_INTERVAL_MS);
      heartbeat.unref();

      return () => {
        clearInterval(heartbeat);
        subscriber.close();
        try {
          this.broadcaster.unsubscribe(subscriptionId);
        } catch (error) {
          this.logger.warn(
            `No se pudo retirar la suscripción ${subscriptionId}: ${this.errorMessage(error)}`,
          );
        }
      };
    });
  }

  private parseRequest(body: unknown) {
    try {
      return parsePublishOrderEventRequest(body);
    } catch (error) {
      if (error instanceof InvalidPublishOrderEventRequestError) {
        throw new BadRequestException(error.message);
      }

      throw error;
    }
  }

  private topic(): string {
    const configured = process.env.KAFKA_TOPIC?.trim();
    return configured && configured.length > 0
      ? configured
      : DEFAULT_TOPIC;
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}