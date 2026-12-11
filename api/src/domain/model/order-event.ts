/**
 * Evento canónico que viaja entre el productor, el consumidor y el stream
 * HTTP. Las fechas se conservan como texto ISO para no acoplar el dominio a
 * un formato de serialización concreto. Mostrar en vivo el estado de las ordenes
 * es el propósito principal del stream que consume este evento.
 */
export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly occurredAt: string;
}

export class InvalidOrderEventError extends Error {
  constructor(detail: string) {
    super(`Evento de orden inválido: ${detail}`);
    this.name = 'InvalidOrderEventError';
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Valida únicamente la forma del contrato. La interpretación del estado y la
 * vigencia temporal pertenecen a los casos de uso, no al modelo de datos.
 */
export function isOrderEvent(value: unknown): value is OrderEvent {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    isNonEmptyString(candidate.eventId) &&
    isNonEmptyString(candidate.orderId) &&
    isNonEmptyString(candidate.status) &&
    isNonEmptyString(candidate.occurredAt)
  );
}

/**
 * Crea una copia normalizada para evitar que un payload con espacios o campos
 * adicionales se propague por el resto de la aplicación.
 */
export function createOrderEvent(input: unknown): OrderEvent {
  if (!isOrderEvent(input)) {
    throw new InvalidOrderEventError(
      'se requieren eventId, orderId, status y occurredAt como textos no vacíos',
    );
  }

  return {
    eventId: input.eventId.trim(),
    orderId: input.orderId.trim(),
    status: input.status.trim(),
    occurredAt: input.occurredAt.trim(),
  };
}

/**
 * Deserializa y valida un evento recibido como JSON. El error conserva un
 * mensaje útil para que el adaptador pueda registrar el registro omitido.
 */
export function parseOrderEvent(serialized: string): OrderEvent {
  if (!isNonEmptyString(serialized)) {
    throw new InvalidOrderEventError('el contenido JSON está vacío');
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(serialized);
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'JSON malformado';
    throw new InvalidOrderEventError(detail);
  }

  return createOrderEvent(decoded);
}