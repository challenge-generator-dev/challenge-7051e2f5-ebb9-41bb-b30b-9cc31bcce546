import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventReceiver } from '../domain/ports/order-event-receiver.port';
import { OrderEventBatcher } from './order-event-batcher';

/**
 * Adaptador de entrada que conecta el receptor de eventos con el buffer
 * acotado del batcher. La entrega se considera aceptada únicamente cuando
 * `enqueue` resuelve la promesa.
 *
 * Cuando el buffer alcanza su capacidad, el batcher rechaza con su error de
 * saturación. Este adaptador no lo captura ni lo convierte en éxito: propaga
 * el rechazo para que el consumidor Kafka conserve el offset sin confirmar y
 * el registro pueda reintentarse. Traducir la saturación a una resolución
 * vacía provocaría pérdida silenciosa de eventos.
 */
export class BatchingOrderEventReceiver implements OrderEventReceiver {
  constructor(private readonly batcher: OrderEventBatcher) {
    if (!batcher || typeof batcher.enqueue !== 'function') {
      throw new TypeError(
        'BatchingOrderEventReceiver requiere un OrderEventBatcher con enqueue',
      );
    }
  }

  async receive(event: OrderEvent): Promise<void> {
    if (!event || typeof event !== 'object') {
      throw new TypeError('El receptor requiere un OrderEvent válido');
    }

    await this.batcher.enqueue(event);
  }

  async handle(event: OrderEvent): Promise<void> {
    await this.receive(event);
  }

  async onEvent(event: OrderEvent): Promise<void> {
    await this.receive(event);
  }
}

export default BatchingOrderEventReceiver;