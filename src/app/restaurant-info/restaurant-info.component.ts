import { Component } from '@angular/core';

@Component({
  selector: 'app-restaurant-info',
  templateUrl: './restaurant-info.component.html',
  styleUrls: ['./restaurant-info.component.scss']
})
export class RestaurantInfoComponent {
  isInfoOpen = false;
  isInfoClosing = false;

  openInfo(): void {
    this.isInfoClosing = false;
    this.isInfoOpen = true;
  }

  closeInfo(): void {
    if (this.isInfoClosing) {
      return;
    }

    this.isInfoClosing = true;
    window.setTimeout(() => {
      this.isInfoOpen = false;
      this.isInfoClosing = false;
    }, 220);
  }
}
