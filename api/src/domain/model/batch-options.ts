/**
 * Parámetros del procesamiento por lotes. La capacidad limita la memoria
 * retenida, maxSize controla el trabajo por flush y flushIntervalMs fija la
 * latencia máxima de un lote incompleto.
 */
export interface BatchOptions {
  readonly capacity: number;
  readonly maxSize: number;
  readonly flushIntervalMs: number;
}

export interface BatchOptionsInput {
  readonly capacity?: number;
  readonly maxSize?: number;
  readonly flushIntervalMs?: number;
}

export const DEFAULT_BATCH_CAPACITY = 1_000;
export const DEFAULT_BATCH_MAX_SIZE = 100;
export const DEFAULT_BATCH_FLUSH_INTERVAL_MS = 250;

function positiveInteger(value: number, field: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`La opción de lote ${field} debe ser un entero positivo`);
  }
  return value;
}

/**
 * Valida la relación entre capacidad y tamaño de lote. Un lote mayor que el
 * buffer nunca podría completarse y dejaría eventos bloqueados indefinidamente.
 */
export function assertBatchOptions(options: BatchOptions): void {
  positiveInteger(options.capacity, 'capacity');
  positiveInteger(options.maxSize, 'maxSize');
  positiveInteger(options.flushIntervalMs, 'flushIntervalMs');

  if (options.maxSize > options.capacity) {
    throw new Error('La opción de lote maxSize no puede superar capacity');
  }
}

export function createBatchOptions(input: BatchOptionsInput = {}): BatchOptions {
  const options: BatchOptions = {
    capacity: positiveInteger(
      input.capacity ?? DEFAULT_BATCH_CAPACITY,
      'capacity',
    ),
    maxSize: positiveInteger(input.maxSize ?? DEFAULT_BATCH_MAX_SIZE, 'maxSize'),
    flushIntervalMs: positiveInteger(
      input.flushIntervalMs ?? DEFAULT_BATCH_FLUSH_INTERVAL_MS,
      'flushIntervalMs',
    ),
  };

  assertBatchOptions(options);
  return options;
}