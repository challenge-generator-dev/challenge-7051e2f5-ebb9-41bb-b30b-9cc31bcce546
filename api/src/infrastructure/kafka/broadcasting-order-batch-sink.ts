import { OrderEventBroadcaster } from '../../application/order-event-broadcaster';
import type { OrderEvent } from '../../domain/model/order-event';

/**
 * Destino de lotes aceptado por el batcher. Su única responsabilidad es
 * trasladar el lote al broadcaster conservando el orden de aceptación: cada
 * evento se publica y se espera antes de pasar al siguiente.
 *
 * Si el broadcaster rechaza la publicación, el error se propaga para que el
 * batcher conserve el lote como pendiente de reintento en lugar de avanzar
 * con eventos posteriores. Los fallos individuales de suscriptores no llegan
 * hasta aquí porque el broadcaster los aísla por diseño.
 */
export class BroadcastingOrderBatchSink {
  constructor(private readonly broadcaster: OrderEventBroadcaster) {
    if (!broadcaster || typeof broadcaster.publish !== 'function') {
      throw new TypeError(
        'BroadcastingOrderBatchSink requiere un OrderEventBroadcaster con publish',
      );
    }
  }

  async sink(batch: readonly OrderEvent[]): Promise<void> {
    await this.deliverBatch(batch);
  }

  async write(batch: readonly OrderEvent[]): Promise<void> {
    await this.deliverBatch(batch);
  }

  async accept(batch: readonly OrderEvent[]): Promise<void> {
    await this.deliverBatch(batch);
  }

  async send(batch: readonly OrderEvent[]): Promise<void> {
    await this.deliverBatch(batch);
  }

  private async deliverBatch(batch: readonly OrderEvent[]): Promise<void> {
    if (!Array.isArray(batch)) {
      throw new TypeError('El lote recibido debe ser un arreglo de eventos');
    }

    for (const event of batch) {
      await this.broadcaster.publish(event);
    }
  }
}

export { BroadcastingOrderBatchSink as BroadcastingOrderBatchSinkAdapter };
export default BroadcastingOrderBatchSink;