import { Component } from '@angular/core';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  description?: string;
  image?: string;
  instructions?: string;
}

interface PlacedOrder {
  orderNumber: string;
  placedAt: string;
  fulfilment: 'delivery' | 'pickup' | 'table-booking';
  customer: { name: string; phone: string; email: string };
  comment?: string;
  deliveryLocation?: string | null;
  deliveryInstructions?: string | null;
  pickupSlot?: string | null;
  paymentMethod: string;
  bookingDetails?: { date: string; time: string; persons: number } | null;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

@Component({
  selector: 'app-orders-detail',
  templateUrl: './orders-detail.component.html',
  styleUrls: ['./orders-detail.component.scss']
})
export class OrdersDetailComponent {
  readonly order = this.restoreOrder();

  get itemCount(): number {
    return this.order?.items.reduce((count, item) => count + item.quantity, 0) ?? 0;
  }

  get orderTypeLabel(): string {
    if (this.order?.fulfilment === 'table-booking') return 'Table Booking';
    return this.order?.fulfilment === 'pickup' ? 'Pick-up' : 'Delivery';
  }

  get menuQueryParams(): Record<string, string> {
    return this.order?.fulfilment === 'pickup' ? { pickup: 'active' } : { delivery: 'active' };
  }

  private restoreOrder(): PlacedOrder | null {
    try {
      const order: unknown = JSON.parse(localStorage.getItem('finora-last-order') ?? 'null');
      if (!order || typeof order !== 'object') return null;
      const candidate = order as Partial<PlacedOrder>;
      return typeof candidate.orderNumber === 'string' && Array.isArray(candidate.items)
        ? candidate as PlacedOrder
        : null;
    } catch {
      return null;
    }
  }
}
