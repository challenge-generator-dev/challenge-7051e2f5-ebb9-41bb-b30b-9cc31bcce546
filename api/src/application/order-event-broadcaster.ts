// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventSubscriber } from '../domain/ports/order-event-subscriber.port';

/**
 * Difusor de eventos hacia las suscripciones activas del stream.
 *
 * Las publicaciones se encadenan para conservar el orden de invocación. Un
 * suscriptor que falla se retira de inmediato y no afecta a los demás.
 */
export class OrderEventBroadcaster {
  private readonly subscriptions = new Map<string, OrderEventSubscriber>();
  private sequence = 0;
  private queue: Promise<void> = Promise.resolve();

  // TODO(reto): encadenar la difusión en `queue` y devolver la promesa resultante.
  publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }

  // TODO(reto): registrar el suscriptor, generar un id con `sequence` y devolverlo.
  subscribe(subscriber: OrderEventSubscriber): string {
    throw new Error('TODO(reto): subscribe');
  }

  // TODO(reto): cerrar y retirar la suscripción indicada del mapa.
  unsubscribe(subscriptionId: string): void {
    throw new Error('TODO(reto): unsubscribe');
  }

  // TODO(reto): entregar el evento a cada suscriptor activo usando `deliver`.
  private async broadcast(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): broadcast');
  }

  // TODO(reto): invocar al suscriptor y retirarlo si la entrega falla.
  private async deliver(
    subscriber: OrderEventSubscriber,
    event: OrderEvent,
  ): Promise<void> {
    throw new Error('TODO(reto): deliver');
  }
}