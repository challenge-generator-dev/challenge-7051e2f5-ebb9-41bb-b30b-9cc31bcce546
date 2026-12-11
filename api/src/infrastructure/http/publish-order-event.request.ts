/**
 * Contrato de entrada para la publicación HTTP de eventos de orden.
 *
 * La validación se concentra en este adaptador para que el controlador no
 * propague cuerpos parcialmente válidos hacia el gateway. Solo se exige el
 * formato del contrato; la interpretación del estado de la orden pertenece a
 * los consumidores del evento.
 */
export interface PublishOrderEventRequest {
  readonly orderId: string;
  readonly status: string;
  readonly occurredAt?: string;
}

export interface ValidatedPublishOrderEventRequest {
  readonly orderId: string;
  readonly status: string;
  readonly occurredAt?: string;
}

export class InvalidPublishOrderEventRequestError extends Error {
  constructor(detail: string) {
    super(`Solicitud de evento inválida: ${detail}`);
    this.name = 'InvalidPublishOrderEventRequestError';
  }
}

const MAX_ORDER_ID_LENGTH = 120;
const MAX_STATUS_LENGTH = 80;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredText(
  value: unknown,
  field: string,
  maxLength: number,
): string {
  if (typeof value !== 'string') {
    throw new InvalidPublishOrderEventRequestError(
      `${field} debe ser un texto`,
    );
  }

  const normalized = value.trim();
  if (normalized.length === 0) {
    throw new InvalidPublishOrderEventRequestError(
      `${field} no puede estar vacío`,
    );
  }

  if (normalized.length > maxLength) {
    throw new InvalidPublishOrderEventRequestError(
      `${field} no puede superar ${maxLength} caracteres`,
    );
  }

  return normalized;
}

function optionalOccurredAt(value: unknown): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new InvalidPublishOrderEventRequestError(
      'occurredAt debe ser una fecha en formato ISO 8601',
    );
  }

  const normalized = value.trim();
  if (normalized.length === 0) {
    throw new InvalidPublishOrderEventRequestError(
      'occurredAt no puede estar vacío cuando se envía',
    );
  }

  const timestamp = Date.parse(normalized);
  if (Number.isNaN(timestamp)) {
    throw new InvalidPublishOrderEventRequestError(
      'occurredAt debe ser una fecha válida en formato ISO 8601',
    );
  }

  return new Date(timestamp).toISOString();
}

/**
 * Normaliza y valida el cuerpo recibido. Los campos adicionales se descartan
 * para que el evento publicado cumpla exactamente el contrato del topic.
 */
export function parsePublishOrderEventRequest(
  body: unknown,
): ValidatedPublishOrderEventRequest {
  if (!isRecord(body)) {
    throw new InvalidPublishOrderEventRequestError(
      'el cuerpo debe ser un objeto JSON',
    );
  }

  const orderId = requiredText(
    body.orderId,
    'orderId',
    MAX_ORDER_ID_LENGTH,
  );
  const status = requiredText(body.status, 'status', MAX_STATUS_LENGTH);
  const occurredAt = optionalOccurredAt(body.occurredAt);

  if (occurredAt === undefined) {
    return { orderId, status };
  }

  return { orderId, status, occurredAt };
}