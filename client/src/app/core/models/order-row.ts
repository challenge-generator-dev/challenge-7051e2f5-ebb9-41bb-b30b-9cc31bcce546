import { OrderEvent } from './order-event';

export interface OrderRow {
  eventId: string;
  orderId: string;
  status: string;
  occurredAt: string;
}

export function toOrderRow(event: OrderEvent): OrderRow {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    occurredAt: event.occurredAt,
  };
}

export function upsertOrderEvent(
  currentRows: ReadonlyMap<string, OrderRow>,
  event: OrderEvent,
): ReadonlyMap<string, OrderRow> {
  const nextRows = new Map(currentRows);
  nextRows.set(event.orderId, toOrderRow(event));
  return nextRows;
}

export function selectOrderRowsByRecency(
  rows: ReadonlyMap<string, OrderRow>,
): OrderRow[] {
  return Array.from(rows.values()).sort((left, right) => {
    const byOccurrence = right.occurredAt.localeCompare(left.occurredAt);

    return byOccurrence !== 0
      ? byOccurrence
      : left.orderId.localeCompare(right.orderId);
  });
}

export function replaceOrderRows(
  events: readonly OrderEvent[],
): ReadonlyMap<string, OrderRow> {
  const rows = new Map<string, OrderRow>();

  for (const event of events) {
    rows.set(event.orderId, toOrderRow(event));
  }

  return rows;
}