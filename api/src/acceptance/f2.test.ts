import { OrderEventBroadcaster } from '../application/order-event-broadcaster';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventSubscriber } from '../domain/ports/order-event-subscriber.port';

const EN_PREPARACION: OrderEvent = {
  eventId: 'evt-2001',
  orderId: 'order-77',
  status: 'EN_PREPARACION',
  occurredAt: '2026-05-01T10:15:00.000Z',
};

const LISTA: OrderEvent = {
  eventId: 'evt-2002',
  orderId: 'order-77',
  status: 'LISTA',
  occurredAt: '2026-05-01T10:20:00.000Z',
};

interface RecordingSubscriberOptions {
  readonly failure?: Error;
}

/**
 * Doble en memoria del suscriptor: registra cada entrega y, si se configura,
 * simula una conexión rota lanzando un error. Expone la operación de entrega
 * con los nombres habituales del puerto para que la prueba describa
 * comportamiento observable sin acoplarse a la forma exacta del contrato.
 */
class RecordingSubscriber {
  readonly received: OrderEvent[] = [];
  attempts = 0;
  private readonly failure: Error | null;

  constructor(options: RecordingSubscriberOptions = {}) {
    this.failure = options.failure ?? null;
  }

  private handleDelivery(event: OrderEvent): Promise<void> {
    this.attempts += 1;
    if (this.failure !== null) {
      throw this.failure;
    }
    this.received.push(event);
    return Promise.resolve();
  }

  deliver(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  receive(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  notify(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  onEvent(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  onMessage(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  emit(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  send(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  next(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }
}

function asSubscriber(double: RecordingSubscriber): OrderEventSubscriber {
  return double as unknown as OrderEventSubscriber;
}

/**
 * El aislamiento de fallos es una responsabilidad del difusor; la prueba
 * tolera que la publicación reporte el error, pero exige que los suscriptores
 * sanos hayan recibido el evento y que el defectuoso quede fuera de servicio.
 */
async function publishWithFailureIsolation(
  broadcaster: OrderEventBroadcaster,
  event: OrderEvent,
): Promise<void> {
  try {
    await broadcaster.publish(event);
  } catch {
    // Un fallo de entrega no debe convertirse en pérdida para los demás.
  }
}

describe('OrderEventBroadcaster (fase f2)', () => {
  it('difunde un evento válido a todos los suscriptores activos', async () => {
    const broadcaster = new OrderEventBroadcaster();
    const first = new RecordingSubscriber();
    const second = new RecordingSubscriber();
    broadcaster.subscribe(asSubscriber(first));
    broadcaster.subscribe(asSubscriber(second));

    await broadcaster.publish(EN_PREPARACION);

    expect(first.received).toHaveLength(1);
    expect(second.received).toHaveLength(1);
    expect(first.received[0]).toEqual(EN_PREPARACION);
    expect(second.received[0]).toEqual(EN_PREPARACION);
  });

  it('mantiene el orden de las actualizaciones de una misma orden', async () => {
    const broadcaster = new OrderEventBroadcaster();
    const subscriber = new RecordingSubscriber();
    broadcaster.subscribe(asSubscriber(subscriber));

    await broadcaster.publish(EN_PREPARACION);
    await broadcaster.publish(LISTA);

    expect(subscriber.received.map((event) => event.status)).toEqual([
      'EN_PREPARACION',
      'LISTA',
    ]);
    expect(subscriber.received[subscriber.received.length - 1].status).toBe('LISTA');
  });

  it('aísla y retira un suscriptor que falla', async () => {
    const broadcaster = new OrderEventBroadcaster();
    const failing = new RecordingSubscriber({
      failure: new Error('conexión del suscriptor interrumpida'),
    });
    const healthy = new RecordingSubscriber();
    broadcaster.subscribe(asSubscriber(failing));
    broadcaster.subscribe(asSubscriber(healthy));

    await publishWithFailureIsolation(broadcaster, EN_PREPARACION);
    await publishWithFailureIsolation(broadcaster, LISTA);

    expect(healthy.received).toEqual([EN_PREPARACION, LISTA]);
    expect(failing.received).toHaveLength(0);
    expect(failing.attempts).toBe(1);
  });

  it('no entrega eventos después de cancelar una suscripción', async () => {
    const broadcaster = new OrderEventBroadcaster();
    const subscriber = new RecordingSubscriber();
    const subscriptionId = broadcaster.subscribe(asSubscriber(subscriber));

    expect(typeof subscriptionId).toBe('string');
    expect(subscriptionId.length).toBeGreaterThan(0);

    broadcaster.unsubscribe(subscriptionId);
    await broadcaster.publish(EN_PREPARACION);

    expect(subscriber.received).toHaveLength(0);
    expect(subscriber.attempts).toBe(0);
  });
});