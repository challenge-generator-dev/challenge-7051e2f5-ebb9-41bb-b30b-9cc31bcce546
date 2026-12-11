// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { BatchOptions } from '../domain/model/batch-options';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderBatchSink } from '../domain/ports/order-batch-sink.port';

export interface BatcherClock {
  setInterval(callback: () => void, intervalMs: number): unknown;
  clearInterval(handle: unknown): void;
}

export class BatchSaturationError extends Error {
  readonly code = 'BATCH_SATURATED';

  constructor(readonly capacity: number) {
    super(`El buffer de eventos alcanzó su capacidad (${capacity}); el evento fue rechazado`);
    this.name = 'BatchSaturationError';
  }
}

export {
  BatchSaturationError as BatchCapacityExceededError,
  BatchSaturationError as OrderEventBatchSaturatedError,
};

type BatchSinkMethod = (batch: readonly OrderEvent[]) => Promise<unknown>;

const SINK_METHOD_NAMES = [
  'deliver',
  'deliverBatch',
  'send',
  'sendBatch',
  'write',
  'writeBatch',
  'publish',
  'publishBatch',
  'accept',
  'process',
  'flush',
] as const;

export class OrderEventBatcher {
  private readonly sink: OrderBatchSink;
  private readonly options: BatchOptions;
  private readonly clock: BatcherClock | undefined;
  private readonly buffer: OrderEvent[] = [];
  private retryBatchSize: number | null = null;
  private flushPromise: Promise<void> | null = null;
  private timerHandle: unknown = null;
  private timerActive = false;

  constructor(sink: OrderBatchSink, options: BatchOptions, clock?: BatcherClock);
  constructor(options: BatchOptions, sink: OrderBatchSink, clock?: BatcherClock);
  constructor(
    first: OrderBatchSink | BatchOptions,
    second: BatchOptions | OrderBatchSink,
    clock?: BatcherClock,
  ) {
    if (isBatchOptions(first)) {
      this.options = normalizeOptions(first);
      this.sink = second as OrderBatchSink;
    } else {
      this.sink = first;
      this.options = normalizeOptions(second as BatchOptions);
    }
    this.clock = clock;
  }

  start(): void {
    if (this.timerActive) {
      return;
    }

    this.timerActive = true;
    const tick = (): void => {
      void this.flush().catch(() => undefined);
    };

    this.timerHandle = this.clock
      ? this.clock.setInterval(tick, this.options.flushIntervalMs)
      : setInterval(tick, this.options.flushIntervalMs);
  }

  async enqueue(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): enqueue');
  }

  flush(): Promise<void> {
    throw new Error('TODO(reto): flush');
  }

  async stop(): Promise<void> {
    throw new Error('TODO(reto): stop');
  }

  private async drain(): Promise<void> {
    throw new Error('TODO(reto): drain');
  }

  private async deliver(batch: readonly OrderEvent[]): Promise<void> {
    throw new Error('TODO(reto): deliver');
  }

  private clearTimer(): void {
    throw new Error('TODO(reto): clearTimer');
  }
}

function isBatchOptions(value: OrderBatchSink | BatchOptions): value is BatchOptions {
  const candidate = value as Partial<BatchOptions>;
  return (
    typeof candidate.capacity === 'number' &&
    typeof candidate.maxSize === 'number' &&
    typeof candidate.flushIntervalMs === 'number'
  );
}

function normalizeOptions(options: BatchOptions): BatchOptions {
  return {
    capacity: positiveInteger(options.capacity, 'capacity'),
    maxSize: positiveInteger(options.maxSize, 'maxSize'),
    flushIntervalMs: positiveInteger(options.flushIntervalMs, 'flushIntervalMs'),
  };
}

function positiveInteger(value: number, field: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`BatchOptions.${field} debe ser un entero positivo`);
  }
  return value;
}