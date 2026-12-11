// Adaptador SSE del puerto OrderEventsGateway.
// Traduce el stream del servidor a eventos OrderEvent validados y
// convierte los fallos de transporte en OrderEventsGatewayError.
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  ORDER_EVENTS_API_CONFIG,
  resolveOrderEventsStreamUrl,
} from '../config/api.config';
import { OrderEvent, isOrderEvent } from '../models/order-event';
import {
  OrderEventsGateway,
  OrderEventsGatewayError,
  OrderEventStream,
} from '../ports/order-events-gateway.port';

function decodeOrderEvent(rawData: unknown): OrderEvent {
  if (typeof rawData !== 'string') {
    throw new OrderEventsGatewayError(
      'invalid-event',
      'El stream entregó un mensaje SSE sin datos JSON.',
    );
  }

  let payload: unknown;

  try {
    payload = JSON.parse(rawData);
  } catch (cause) {
    throw new OrderEventsGatewayError(
      'invalid-event',
      'El stream entregó un mensaje cuyo contenido no es JSON válido.',
      { cause },
    );
  }

  if (!isOrderEvent(payload)) {
    throw new OrderEventsGatewayError(
      'invalid-event',
      'El evento recibido no cumple el contrato OrderEvent.',
    );
  }

  return payload;
}

@Injectable({ providedIn: 'root' })
export class OrderEventsApiGateway extends OrderEventsGateway {
  private readonly config = inject(ORDER_EVENTS_API_CONFIG);

  readonly streamUrl = resolveOrderEventsStreamUrl(this.config);

  streamOrderEvents(): OrderEventStream {
    return new Observable<OrderEvent>((subscriber) => {
      if (typeof EventSource === 'undefined') {
        subscriber.error(
          new OrderEventsGatewayError(
            'transport-unavailable',
            'Este entorno no dispone de EventSource para consumir el stream SSE.',
          ),
        );
        return undefined;
      }

      let source: EventSource;

      try {
        source = new EventSource(this.streamUrl, {
          withCredentials: this.config.withCredentials,
        });
      } catch (cause) {
        subscriber.error(
          new OrderEventsGatewayError(
            'connection-failed',
            'No fue posible abrir la conexión con el stream de órdenes.',
            { cause },
          ),
        );
        return undefined;
      }

      source.onmessage = (message: MessageEvent<unknown>) => {
        try {
          subscriber.next(decodeOrderEvent(message.data));
        } catch (cause) {
          subscriber.error(cause);
        }
      };

      source.onerror = () => {
        subscriber.error(
          new OrderEventsGatewayError(
            'connection-failed',
            'La conexión con el stream de órdenes se interrumpió.',
          ),
        );
      };

      return () => {
        source.onmessage = null;
        source.onerror = null;
        source.close();
      };
    });
  }
}