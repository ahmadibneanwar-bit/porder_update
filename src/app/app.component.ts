import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  constructor(private router: Router) {}

  get isCartPage(): boolean {
    return this.router.url.startsWith('/cart');
  }
  get showRestaurantInfo(): boolean {
    return !this.isCartPage
      && !this.router.url.startsWith('/checkout')
      && !this.router.url.startsWith('/orders_detail')
      && !this.router.url.startsWith('/privacy-policy')
      && !this.router.url.startsWith('/terms-and-conditions');
  }
  get showCheckoutOffer(): boolean {
    return this.router.url.startsWith('/checkout');
  }
  readonly restaurantOffer = {
    description: '15% Discount on Takeaway',
    code: 'DISC15'
  };
}
