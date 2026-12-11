export interface OrderEvent {
  eventId: string;
  orderId: string;
  status: string;
  occurredAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRequiredText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredText(value['eventId']) &&
    isRequiredText(value['orderId']) &&
    isRequiredText(value['status']) &&
    isRequiredText(value['occurredAt'])
  );
}

export function parseOrderEvent(value: unknown): OrderEvent {
  if (!isOrderEvent(value)) {
    throw new TypeError(
      'El mensaje SSE no contiene un OrderEvent válido: se requieren eventId, orderId, status y occurredAt.',
    );
  }

  return {
    eventId: value.eventId,
    orderId: value.orderId,
    status: value.status,
    occurredAt: value.occurredAt,
  };
}