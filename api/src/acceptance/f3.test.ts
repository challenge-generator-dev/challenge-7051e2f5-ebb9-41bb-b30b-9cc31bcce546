import {
  BatchSaturationError,
  OrderEventBatcher,
} from '../application/order-event-batcher';
import type { BatchOptions } from '../domain/model/batch-options';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderBatchSink } from '../domain/ports/order-batch-sink.port';

class ControlledSink {
  readonly attemptedBatches: OrderEvent[][] = [];
  readonly acceptedBatches: OrderEvent[][] = [];
  activeDeliveries = 0;
  maxActiveDeliveries = 0;
  private failuresRemaining = 0;
  private gate: Promise<void> | null = null;
  private releaseGate: (() => void) | null = null;
  private deliveryStarted: Promise<void> | null = null;
  private notifyDeliveryStarted: (() => void) | null = null;

  failNextDelivery(): void {
    this.failuresRemaining += 1;
  }

  blockNextDelivery(): void {
    this.gate = new Promise<void>((resolve) => {
      this.releaseGate = resolve;
    });
    this.deliveryStarted = new Promise<void>((resolve) => {
      this.notifyDeliveryStarted = resolve;
    });
  }

  async waitUntilDeliveryStarts(): Promise<void> {
    if (this.deliveryStarted !== null) {
      await this.deliveryStarted;
    }
  }

  releaseBlockedDelivery(): void {
    this.releaseGate?.();
    this.releaseGate = null;
    this.gate = null;
  }

  asPort(): OrderBatchSink {
    return this as unknown as OrderBatchSink;
  }

  async deliver(batch: readonly OrderEvent[]): Promise<void> {
    this.attemptedBatches.push([...batch]);
    this.activeDeliveries += 1;
    this.maxActiveDeliveries = Math.max(
      this.maxActiveDeliveries,
      this.activeDeliveries,
    );

    try {
      if (this.failuresRemaining > 0) {
        this.failuresRemaining -= 1;
        throw new Error('fallo transitorio del destino');
      }

      this.notifyDeliveryStarted?.();
      this.notifyDeliveryStarted = null;

      if (this.gate !== null) {
        await this.gate;
      }

      this.acceptedBatches.push([...batch]);
    } finally {
      this.activeDeliveries -= 1;
    }
  }
}

function event(id: string): OrderEvent {
  return {
    eventId: `evt-${id}`,
    orderId: `order-${id}`,
    status: 'CREATED',
    occurredAt: `2026-01-01T00:00:0${id}.000Z`,
  };
}

function options(overrides: Partial<BatchOptions> = {}): BatchOptions {
  return {
    capacity: 6,
    maxSize: 3,
    flushIntervalMs: 100,
    ...overrides,
  };
}

describe('OrderEventBatcher', () => {
  it('vacía un lote al alcanzar el tamaño configurado', async () => {
    const sink = new ControlledSink();
    const batcher = new OrderEventBatcher(
      sink.asPort(),
      options({ capacity: 3, maxSize: 3 }),
    );
    const e1 = event('1');
    const e2 = event('2');
    const e3 = event('3');

    await batcher.enqueue(e1);
    await batcher.enqueue(e2);
    await batcher.enqueue(e3);

    expect(sink.acceptedBatches).toEqual([[e1, e2, e3]]);
    expect(sink.attemptedBatches).toHaveLength(1);
    await batcher.stop();
  });

  it('vacía un lote parcial al vencer el intervalo', async () => {
    jest.useFakeTimers();
    try {
      const sink = new ControlledSink();
      const batcher = new OrderEventBatcher(
        sink.asPort(),
        options({ capacity: 10, maxSize: 10, flushIntervalMs: 100 }),
      );
      const pending = event('1');

      batcher.start();
      await batcher.enqueue(pending);
      expect(sink.acceptedBatches).toHaveLength(0);

      await jest.advanceTimersByTimeAsync(100);

      expect(sink.acceptedBatches).toEqual([[pending]]);
      expect(sink.attemptedBatches).toHaveLength(1);
      await batcher.stop();
    } finally {
      jest.useRealTimers();
    }
  });

  it('acota la memoria y señaliza saturación con un destino lento', async () => {
    const sink = new ControlledSink();
    sink.blockNextDelivery();
    const batcher = new OrderEventBatcher(
      sink.asPort(),
      options({ capacity: 2, maxSize: 2 }),
    );
    const e1 = event('1');
    const e2 = event('2');
    const e3 = event('3');

    const first = batcher.enqueue(e1);
    const second = batcher.enqueue(e2);
    await sink.waitUntilDeliveryStarts();

    await expect(batcher.enqueue(e3)).rejects.toBeInstanceOf(BatchSaturationError);
    expect(sink.attemptedBatches).toEqual([[e1, e2]]);

    sink.releaseBlockedDelivery();
    await Promise.all([first, second]);
    await batcher.stop();

    expect(sink.acceptedBatches).toEqual([[e1, e2]]);
  });

  it('reintenta un lote fallido sin perder ni reordenar eventos', async () => {
    const sink = new ControlledSink();
    sink.failNextDelivery();
    const batcher = new OrderEventBatcher(
      sink.asPort(),
      options({ capacity: 6, maxSize: 4, flushIntervalMs: 100 }),
    );
    const e1 = event('1');
    const e2 = event('2');
    const e3 = event('3');
    const e4 = event('4');

    await batcher.enqueue(e1);
    await batcher.enqueue(e2);
    await expect(batcher.flush()).rejects.toThrow('fallo transitorio del destino');

    await batcher.enqueue(e3);
    await batcher.enqueue(e4);
    await batcher.flush();

    expect(sink.attemptedBatches).toEqual([
      [e1, e2],
      [e1, e2],
      [e3, e4],
    ]);
    expect(sink.acceptedBatches).toEqual([
      [e1, e2],
      [e3, e4],
    ]);
    expect(sink.maxActiveDeliveries).toBe(1);
    await batcher.stop();
  });
});