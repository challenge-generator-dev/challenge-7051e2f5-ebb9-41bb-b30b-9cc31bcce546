import type { OrderEvent } from '../model/order-event';

/**
 * Contrato mínimo que el broadcaster necesita para entregar eventos sin
 * conocer el transporte del suscriptor. Una implementación puede escribir en
 * una respuesta SSE, acumular en memoria para una prueba o reenviar a otro
 * proceso.
 *
 * La entrega se considera correcta cuando la promesa se resuelve. Si se
 * rechaza, el broadcaster retira la suscripción y ejecuta el cierre para que
 * el adaptador libere sus recursos.
 */
export interface OrderEventSubscriber {
  deliver(event: OrderEvent): void | Promise<void>;
  close(): void | Promise<void>;
  closed?: boolean;
}

export const ORDER_EVENT_SUBSCRIBER = Symbol('OrderEventSubscriber');
export const ORDER_EVENT_SUBSCRIBER_PORT = ORDER_EVENT_SUBSCRIBER;

export type OrderEventSubscriberPort = OrderEventSubscriber;