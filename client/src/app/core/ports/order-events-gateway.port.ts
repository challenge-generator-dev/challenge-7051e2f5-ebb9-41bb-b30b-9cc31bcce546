import { InjectionToken, Provider, Type } from '@angular/core';
import { Observable } from 'rxjs';

import { OrderEvent } from '../models/order-event';

export type OrderEventStream = Observable<OrderEvent>;

export type OrderEventsGatewayErrorCode =
  | 'connection-failed'
  | 'invalid-event'
  | 'transport-unavailable';

export class OrderEventsGatewayError extends Error {
  readonly name = 'OrderEventsGatewayError';

  constructor(
    readonly code: OrderEventsGatewayErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
  }
}

export abstract class OrderEventsGateway {
  abstract streamOrderEvents(): OrderEventStream;
}

export const ORDER_EVENTS_GATEWAY = new InjectionToken<OrderEventsGateway>(
  'ORDER_EVENTS_GATEWAY',
);

export function provideOrderEventsGateway(
  gatewayType: Type<OrderEventsGateway>,
): Provider {
  return {
    provide: ORDER_EVENTS_GATEWAY,
    useClass: gatewayType,
  };
}

export function isOrderEventsGatewayError(
  value: unknown,
): value is OrderEventsGatewayError {
  return value instanceof OrderEventsGatewayError;
}