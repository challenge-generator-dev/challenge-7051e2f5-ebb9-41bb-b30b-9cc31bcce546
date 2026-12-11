import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import {
  STREAM_CONNECTION_STATE_LABELS,
  StreamConnectionState,
  canReceiveOrderEvents,
  isTerminalConnectionState,
} from '../../core/models/stream-connection-state';

@Component({
  selector: 'app-connection-status',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="connection-status"
      aria-labelledby="connection-status-title"
      [attr.data-state]="connectionState()"
    >
      <div class="connection-status__summary">
        <span
          class="connection-status__indicator"
          aria-hidden="true"
        ></span>
        <div class="connection-status__content">
          <h2 id="connection-status-title">Estado de la conexión</h2>
          <p
            class="connection-status__label"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {{ connectionLabel() }}
          </p>
        </div>
      </div>

      <p class="connection-status__description">
        {{ statusDescription() }}
      </p>

      <ng-container *ngTemplateOutlet="errorMessages"></ng-container>

      <ng-template #errorMessages>
        @if (errorMessage(); as message) {
          <div
            class="connection-status__error"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            <strong>Error de conexión</strong>
            <p>{{ message }}</p>
          </div>
        }

        @if (eventErrorMessage(); as message) {
          <div
            class="connection-status__error connection-status__error--event"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            <strong>Evento no procesado</strong>
            <p>{{ message }}</p>
          </div>
        }
      </ng-template>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .connection-status {
      display: grid;
      gap: 0.75rem;
      padding: 1rem;
      border: 1px solid #cbd3df;
      border-inline-start-width: 0.375rem;
      border-radius: 0.375rem;
      background: #ffffff;
      color: #172033;
    }

    .connection-status__summary {
      display: flex;
      gap: 0.75rem;
      align-items: flex-start;
    }

    .connection-status__indicator {
      flex: 0 0 0.75rem;
      width: 0.75rem;
      height: 0.75rem;
      margin-block-start: 0.35rem;
      border: 2px solid currentColor;
      border-radius: 50%;
      background: #697586;
    }

    .connection-status__content {
      min-width: 0;
    }

    .connection-status h2,
    .connection-status p {
      margin: 0;
    }

    .connection-status h2 {
      font-size: 1rem;
    }

    .connection-status__label {
      margin-block-start: 0.2rem;
      font-weight: 700;
    }

    .connection-status__description {
      color: #3e4c63;
      line-height: 1.5;
    }

    .connection-status__error {
      display: grid;
      gap: 0.25rem;
      padding: 0.75rem;
      border: 1px solid #b42318;
      border-radius: 0.25rem;
      background: #fff4f2;
      color: #7a271a;
      overflow-wrap: anywhere;
    }

    .connection-status__error--event {
      border-color: #93470e;
      background: #fffaeb;
      color: #713b12;
    }

    .connection-status[data-state='live'] {
      border-inline-start-color: #17803d;
    }

    .connection-status[data-state='live'] .connection-status__indicator {
      color: #17803d;
      background: #17803d;
    }

    .connection-status[data-state='connecting'],
    .connection-status[data-state='reconnecting'] {
      border-inline-start-color: #8a5a00;
    }

    .connection-status[data-state='connecting'] .connection-status__indicator,
    .connection-status[data-state='reconnecting'] .connection-status__indicator {
      color: #8a5a00;
      background: #f4c95d;
    }

    .connection-status[data-state='error'] {
      border-inline-start-color: #b42318;
    }

    .connection-status[data-state='error'] .connection-status__indicator {
      color: #b42318;
      background: #b42318;
    }

    .connection-status[data-state='closed'] {
      border-inline-start-color: #697586;
    }

    @media (prefers-reduced-motion: no-preference) {
      .connection-status[data-state='connecting'] .connection-status__indicator,
      .connection-status[data-state='reconnecting'] .connection-status__indicator {
        animation: connection-pulse 1.4s ease-in-out infinite;
      }

      @keyframes connection-pulse {
        50% {
          opacity: 0.35;
        }
      }
    }
  `,
})
export class ConnectionStatusComponent {
  readonly connectionState = input.required<StreamConnectionState>();
  readonly connectionLabel = input<string>();
  readonly errorMessage = input<string | null>(null);
  readonly eventErrorMessage = input<string | null>(null);

  protected readonly resolvedConnectionLabel = computed(
    () =>
      this.connectionLabel()?.trim() ||
      STREAM_CONNECTION_STATE_LABELS[this.connectionState()],
  );

  protected readonly statusDescription = computed(() => {
    const state = this.connectionState();

    if (canReceiveOrderEvents(state)) {
      return 'El tablero puede incorporar nuevos eventos y actualizar las órdenes recibidas.';
    }

    if (state === 'connecting') {
      return 'La aplicación está preparando la recepción de eventos.';
    }

    if (state === 'reconnecting') {
      return 'Se conserva la última información válida mientras se restablece la recepción.';
    }

    if (isTerminalConnectionState(state)) {
      return 'Los últimos datos válidos permanecen visibles; la recepción de nuevos eventos no está disponible.';
    }

    return 'El canal de eventos fue cerrado y no recibirá nuevas actualizaciones.';
  });
}