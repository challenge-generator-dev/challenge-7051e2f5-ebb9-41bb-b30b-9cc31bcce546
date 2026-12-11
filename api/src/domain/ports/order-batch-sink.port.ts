import type { OrderEvent } from '../model/order-event';

/**
 * Destino de un lote cerrado por el batcher. El lote se considera aceptado
 * únicamente cuando la promesa se resuelve. Cualquier rechazo o excepción
 * obliga al batcher a conservarlo para reintento antes de avanzar con eventos
 * posteriores.
 */
export interface OrderBatchSink {
  accept(batch: readonly OrderEvent[]): Promise<void>;
}

export const ORDER_BATCH_SINK = Symbol('OrderBatchSink');
export const ORDER_BATCH_SINK_PORT = ORDER_BATCH_SINK;

export type OrderBatchSinkPort = OrderBatchSink;