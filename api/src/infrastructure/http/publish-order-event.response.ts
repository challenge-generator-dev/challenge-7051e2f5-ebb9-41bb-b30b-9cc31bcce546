/**
 * Respuesta de aceptación del evento por parte del broker.
 *
 * acceptedAt representa el instante en que la publicación terminó de forma
 * satisfactoria; si el gateway no puede confirmar el registro, el controlador
 * responde 503 y no construye esta respuesta.
 */
export interface PublishOrderEventResponse {
  readonly eventId: string;
  readonly orderId: string;
  readonly topic: string;
  readonly acceptedAt: string;
}

export interface PublishOrderEventResponseInput {
  readonly eventId: string;
  readonly orderId: string;
  readonly topic: string;
  readonly acceptedAt: string;
}

export class InvalidPublishOrderEventResponseError extends Error {
  constructor(detail: string) {
    super(`Respuesta de publicación inválida: ${detail}`);
    this.name = 'InvalidPublishOrderEventResponseError';
  }
}

function requiredText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidPublishOrderEventResponseError(
      `${field} debe ser un texto no vacío`,
    );
  }

  return value.trim();
}

function requiredTimestamp(value: unknown): string {
  if (typeof value !== 'string') {
    throw new InvalidPublishOrderEventResponseError(
      'acceptedAt debe ser una fecha ISO',
    );
  }

  const normalized = value.trim();
  if (Number.isNaN(Date.parse(normalized))) {
    throw new InvalidPublishOrderEventResponseError(
      'acceptedAt debe ser una fecha válida',
    );
  }

  return new Date(normalized).toISOString();
}

/**
 * Construye una respuesta normalizada para evitar exponer espacios, campos
 * adicionales o fechas ambiguas al cliente que publicó el evento.
 */
export function createPublishOrderEventResponse(
  input: PublishOrderEventResponseInput,
): PublishOrderEventResponse {
  return {
    eventId: requiredText(input.eventId, 'eventId'),
    orderId: requiredText(input.orderId, 'orderId'),
    topic: requiredText(input.topic, 'topic'),
    acceptedAt: requiredTimestamp(input.acceptedAt),
  };
}