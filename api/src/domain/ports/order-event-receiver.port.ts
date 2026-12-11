import type { OrderEvent } from '../model/order-event';

/**
 * Puerto de entrada para un evento ya validado. El consumidor solo confirma el
 * offset después de que la promesa se resuelve; si se rechaza, el registro debe
 * conservarse para reintento o tratamiento de error. Los eventos se reciben para
 * mostrarlos en tiempo real a los clientes conectados.
 */
export interface OrderEventReceiverPort {
  receive(event: OrderEvent): Promise<void>;
}

/**
 * Token de inyección con el mismo nombre que el contrato. Permite usar el
 * puerto como tipo en el dominio y como identificador en el módulo de NestJS
 * sin introducir dependencias del framework en esta capa.
 */
export const OrderEventReceiverPort = Symbol('OrderEventReceiverPort');

export const ORDER_EVENT_RECEIVER = OrderEventReceiverPort;
export const ORDER_EVENT_RECEIVER_PORT = OrderEventReceiverPort;

export type OrderEventReceiver = OrderEventReceiverPort;