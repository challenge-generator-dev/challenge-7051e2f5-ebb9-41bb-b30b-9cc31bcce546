export const STREAM_CONNECTION_STATES = [
  'connecting',
  'live',
  'reconnecting',
  'error',
  'closed',
] as const;

export type StreamConnectionState = (typeof STREAM_CONNECTION_STATES)[number];

export const STREAM_CONNECTION_STATE_LABELS: Readonly<
  Record<StreamConnectionState, string>
> = Object.freeze({
  connecting: 'Conectando con el stream de órdenes',
  live: 'Recibiendo eventos en tiempo real',
  reconnecting: 'Reconectando con el stream de órdenes',
  error: 'No fue posible mantener la conexión',
  closed: 'Conexión cerrada',
});

export function isStreamConnectionState(
  value: unknown,
): value is StreamConnectionState {
  return (
    value === 'connecting' ||
    value === 'live' ||
    value === 'reconnecting' ||
    value === 'error' ||
    value === 'closed'
  );
}

export function canReceiveOrderEvents(state: StreamConnectionState): boolean {
  return state === 'live';
}

export function isTerminalConnectionState(
  state: StreamConnectionState,
): boolean {
  return state === 'error' || state === 'closed';
}