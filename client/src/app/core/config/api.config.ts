import { InjectionToken } from '@angular/core';

export interface OrderEventsApiConfig {
  readonly baseUrl: string;
  readonly orderEventsPath: string;
  readonly withCredentials: boolean;
}

export const ORDER_EVENTS_API_BASE_URL = 'http://localhost:3000';
export const ORDER_EVENTS_STREAM_PATH = '/api/orders/events';

export const DEFAULT_ORDER_EVENTS_API_CONFIG: OrderEventsApiConfig = Object.freeze({
  baseUrl: ORDER_EVENTS_API_BASE_URL,
  orderEventsPath: ORDER_EVENTS_STREAM_PATH,
  withCredentials: false,
});

export const ORDER_EVENTS_API_CONFIG = new InjectionToken<OrderEventsApiConfig>(
  'ORDER_EVENTS_API_CONFIG',
  {
    providedIn: 'root',
    factory: () => DEFAULT_ORDER_EVENTS_API_CONFIG,
  },
);

export function resolveOrderEventsStreamUrl(config: OrderEventsApiConfig): string {
  const baseUrl = config.baseUrl.trim().replace(/\/+$/, '');
  const configuredPath = config.orderEventsPath.trim();

  if (configuredPath.length === 0) {
    throw new Error('La ruta del stream de órdenes no puede estar vacía.');
  }

  const streamPath = configuredPath.startsWith('/')
    ? configuredPath
    : `/${configuredPath}`;

  return baseUrl.length === 0 ? streamPath : `${baseUrl}${streamPath}`;
}

export const ORDER_EVENTS_STREAM_URL = resolveOrderEventsStreamUrl(
  DEFAULT_ORDER_EVENTS_API_CONFIG,
);