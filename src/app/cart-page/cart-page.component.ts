import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CartService } from '../cart.service';

@Component({ selector: 'app-cart-page', templateUrl: './cart-page.component.html' })
export class CartPageComponent {
  fulfilment: 'delivery' | 'pickup' | 'table-booking' = 'delivery';
  constructor(public cart: CartService, private route: ActivatedRoute, private router: Router) {
    if (this.route.snapshot.queryParamMap.get('pickup') === 'active') this.fulfilment = 'pickup';
    else if (this.route.snapshot.queryParamMap.get('delivery') === 'active') this.fulfilment = 'delivery';
  }

  get fulfilmentQueryParams(): Record<string, string> {
    return this.fulfilment === 'pickup' ? { pickup: 'active' } : { delivery: 'active' };
  }

  selectFulfilment(type: 'delivery' | 'pickup' | 'table-booking'): void {
    if (type === 'table-booking') {
      this.router.navigate(['/table-booking']);
      return;
    }
    this.fulfilment = type;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        pickup: type === 'pickup' ? 'active' : null,
        delivery: type === 'delivery' ? 'active' : null
      },
      queryParamsHandling: 'merge'
    });
  }
}
