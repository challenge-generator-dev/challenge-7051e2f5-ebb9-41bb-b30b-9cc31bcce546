// Componente contenedor de la vista en vivo de órdenes.
// SUPERFICIE DE PRÁCTICA: la suscripción al flujo, la reconexión con retroceso,
// la cancelación de temporizadores y el mapa de filas por orderId son el ejercicio.
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';

import { OrderRow } from '../../core/models/order-row';
import {
  STREAM_CONNECTION_STATE_LABELS,
  StreamConnectionState,
} from '../../core/models/stream-connection-state';
import { OrderEventsGateway } from '../../core/ports/order-events-gateway.port';
import { OrderEventsApiGateway } from '../../core/services/order-events-api.gateway';

@Component({
  selector: 'app-orders-live',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: OrderEventsGateway,
      useClass: OrderEventsApiGateway,
    },
  ],
  template: `
    <main class="orders-page">
      <header>
        <p class="eyebrow">Operaciones en vivo</p>
        <h1>Órdenes en tiempo real</h1>
      </header>

      <section
        class="connection-panel"
        [attr.data-state]="connectionState()"
        aria-live="polite"
        aria-atomic="true"
        data-testid="connection-status"
      >
        <strong>{{ connectionLabel() }}</strong>
        <button
          type="button"
          (click)="connect()"
          [disabled]="connectionState() === 'live' || connectionState() === 'connecting'"
          aria-label="Reabrir la conexión con el flujo de órdenes"
        >
          Reconectar
        </button>
      </section>

      @if (errorMessage(); as message) {
        <div class="error-banner" role="alert" data-testid="connection-error">
          <span>{{ message }}</span>
        </div>
      }

      <section aria-labelledby="orders-heading">
        <h2 id="orders-heading">Órdenes recibidas</h2>
        <span data-testid="order-count">{{ orders().length }}</span>

        <table>
          <thead>
            <tr>
              <th scope="col">Orden</th>
              <th scope="col">Estado</th>
              <th scope="col">Último evento</th>
              <th scope="col">Fecha del evento</th>
            </tr>
          </thead>
          <tbody aria-live="polite" aria-relevant="additions text">
            @for (order of orders(); track order.orderId) {
              <tr data-testid="order-row" [attr.data-order-id]="order.orderId">
                <th scope="row">{{ order.orderId }}</th>
                <td>{{ order.status }}</td>
                <td>{{ order.eventId }}</td>
                <td>{{ order.occurredAt }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="4" data-testid="empty-state">
                  Todavía no hay órdenes. Los nuevos eventos aparecerán aquí automáticamente.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </section>
    </main>
  `,
})
export class OrdersLiveComponent implements OnInit, OnDestroy {
  private readonly gateway = inject(OrderEventsGateway);

  readonly connectionState = signal<StreamConnectionState>('connecting');
  readonly orders = signal<OrderRow[]>([]);
  readonly errorMessage = signal<string | null>(null);
  readonly connectionLabel = computed(
    () => STREAM_CONNECTION_STATE_LABELS[this.connectionState()],
  );

  ngOnInit(): void {
    // TODO(reto): abrir el flujo con this.gateway.streamOrderEvents(), aplicar cada evento
    // al mapa por orderId y gestionar estados de conexión y errores.
  }

  connect(): void {
    // TODO(reto): reabrir la suscripción cancelando la anterior y reiniciando el estado.
  }

  ngOnDestroy(): void {
    // TODO(reto): liberar la suscripción y cualquier temporizador de reconexión.
  }
}