import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

import { OrderRow } from '../../core/models/order-row';

@Component({
  selector: 'app-order-row',
  standalone: true,
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="order-row"
      [attr.aria-label]="'Orden ' + order().orderId"
    >
      <div class="order-row__identity">
        <span class="order-row__label">Orden</span>
        <strong class="order-row__identifier">
          {{ order().orderId }}
        </strong>
        <span class="order-row__event">
          Evento {{ order().eventId }}
        </span>
      </div>

      <div class="order-row__status-group">
        <span class="order-row__label">Estado</span>
        <span
          class="order-row__status"
          [attr.data-status]="order().status"
        >
          {{ order().status }}
        </span>
      </div>

      <div class="order-row__timestamp">
        <span class="order-row__label">Última actualización</span>
        <time
          class="order-row__date"
          [attr.datetime]="order().occurredAt"
        >
          {{ order().occurredAt | date: 'dd/MM/yyyy, HH:mm:ss' }}
        </time>
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }

    .order-row {
      display: grid;
      grid-template-columns: minmax(0, 1.5fr) minmax(8rem, 0.7fr) minmax(12rem, 1fr);
      gap: 1rem;
      align-items: center;
      padding: 0.875rem 1rem;
      border-block-end: 1px solid #d8dee9;
      background: #ffffff;
      color: #172033;
    }

    .order-row__identity,
    .order-row__status-group,
    .order-row__timestamp {
      display: grid;
      gap: 0.25rem;
      min-width: 0;
    }

    .order-row__label {
      color: #526079;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      text-transform: uppercase;
    }

    .order-row__identifier,
    .order-row__event,
    .order-row__date {
      overflow-wrap: anywhere;
    }

    .order-row__event {
      color: #526079;
      font-size: 0.8125rem;
    }

    .order-row__status {
      justify-self: start;
      padding: 0.2rem 0.5rem;
      border: 1px solid currentColor;
      border-radius: 0.25rem;
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    .order-row__status[data-status='CREATED'],
    .order-row__status[data-status='PENDING'] {
      color: #715200;
      background: #fff8db;
    }

    .order-row__status[data-status='CONFIRMED'],
    .order-row__status[data-status='COMPLETED'],
    .order-row__status[data-status='DELIVERED'] {
      color: #17633a;
      background: #edf9f1;
    }

    .order-row__status[data-status='CANCELLED'],
    .order-row__status[data-status='FAILED'],
    .order-row__status[data-status='REJECTED'] {
      color: #9b1c1c;
      background: #fff1f1;
    }

    @media (max-width: 42rem) {
      .order-row {
        grid-template-columns: minmax(0, 1fr);
        gap: 0.75rem;
      }
    }
  `,
})
export class OrderRowComponent {
  readonly order = input.required<OrderRow>();
}