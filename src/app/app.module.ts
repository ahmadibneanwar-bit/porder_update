import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule, Routes } from '@angular/router';
import { AppComponent } from './app.component';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { MenuPageComponent } from './menu-page/menu-page.component';
import { RestaurantInfoComponent } from './restaurant-info/restaurant-info.component';
import { FormsModule } from '@angular/forms';
import { CartPageComponent } from './cart-page/cart-page.component';
import { TableBookingComponent } from './table-booking/table-booking.component';
import { CheckoutPageComponent } from './checkout-page/checkout-page.component';
import { OrdersDetailComponent } from './orders-detail/orders-detail.component';
import { LegalPageComponent } from './legal-page/legal-page.component';

const routes: Routes = [
  { path: '', redirectTo: 'menu', pathMatch: 'full' },
  { path: 'menu', component: MenuPageComponent },
  { path: 'cart', component: CartPageComponent },
  { path: 'table-booking', component: TableBookingComponent },
  { path: 'checkout', component: CheckoutPageComponent },
  { path: 'orders_detail', component: OrdersDetailComponent },
  { path: 'privacy-policy', component: LegalPageComponent, data: { type: 'privacy' } },
  { path: 'terms-and-conditions', component: LegalPageComponent, data: { type: 'terms' } },
  { path: '**', redirectTo: 'menu' }
];

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    FooterComponent,
    MenuPageComponent,
    RestaurantInfoComponent,
    CartPageComponent,
    TableBookingComponent,
    CheckoutPageComponent,
    OrdersDetailComponent,
    LegalPageComponent
  ],
  imports: [BrowserModule, FormsModule, RouterModule.forRoot(routes, {
    scrollPositionRestoration: 'top'
  })],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
