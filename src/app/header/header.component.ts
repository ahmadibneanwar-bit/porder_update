import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../cart.service';

type HeaderPanel = 'time' | 'location' | 'language' | 'cart' | 'menu' | null;

interface DeliveryDay {
  label: string;
  date: Date;
}

export interface RestaurantOffer {
  description: string;
  code: string;
}

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  @Input() offer: RestaurantOffer | null = null;

  activePanel: HeaderPanel = null;
  isCartClosing = false;
  isLocationClosing = false;
  isTimeClosing = false;
  locationSearch = '';
  locationStatus = '';
  selectedDayIndex = 0;
  selectedTimeSlot = '13:15 – 13:30';
  confirmedTimeSlot = '50–75 mins';
  selectedLocation = 'Select location';
  selectedLanguage = 'EN';
  copiedOfferCode = false;
  private copyFeedbackTimer?: number;

  constructor(public cart: CartService, private router: Router) {}

  readonly locations = [
    'Oslo',
    'Bergen',
    'Trondheim',
    'Stavanger',
    'Kristiansand',
    'Drammen',
    'Tromsø',
    'Sandnes',
    'Ålesund',
    'Fredrikstad'
  ];
  readonly popularLocations = ['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Kristiansand'];
  readonly deliveryDays = this.createDeliveryDays();
  readonly timeSlots = this.createTimeSlots();
  readonly languages = [
    { code: 'EN', label: 'English' },
    { code: 'NO', label: 'Norwegian' }
  ];

  get filteredLocations(): string[] {
    const query = this.locationSearch.trim().toLocaleLowerCase();
    return query
      ? this.locations.filter(location => location.toLocaleLowerCase().includes(query))
      : [];
  }

  private createDeliveryDays(): DeliveryDay[] {
    const today = new Date();
    return Array.from({ length: 3 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);
      return {
        label: index === 0
          ? 'Today'
          : date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
        date
      };
    });
  }

  private createTimeSlots(): string[] {
    const slots: string[] = [];
    const startMinutes = 13 * 60 + 15;

    for (let index = 0; index < 20; index++) {
      const from = startMinutes + index * 15;
      const to = from + 15;
      slots.push(`${this.formatMinutes(from)} – ${this.formatMinutes(to)}`);
    }

    return slots;
  }

  private formatMinutes(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60) % 24;
    const minutes = totalMinutes % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  togglePanel(panel: Exclude<HeaderPanel, null>): void {
    if (panel === 'cart' && this.activePanel === 'cart') {
      this.closeCart();
      return;
    }

    if (panel === 'location' && this.activePanel === 'location') {
      this.closeLocation();
      return;
    }

    if (panel === 'time' && this.activePanel === 'time') {
      this.closeTime();
      return;
    }

    this.isCartClosing = false;
    this.isLocationClosing = false;
    this.isTimeClosing = false;
    this.locationStatus = '';
    this.activePanel = this.activePanel === panel ? null : panel;
  }

  handleCartClick(): void {
    const isResponsiveDevice = window.matchMedia('(max-width: 980px)').matches;

    if (isResponsiveDevice && this.cart.items.length) {
      this.activePanel = null;
      this.isCartClosing = false;
      void this.router.navigate(['/cart'], { queryParamsHandling: 'preserve' });
      return;
    }

    this.togglePanel('cart');
  }

  closePanel(): void {
    if (this.activePanel === 'cart') {
      this.closeCart();
      return;
    }

    if (this.activePanel === 'location') {
      this.closeLocation();
      return;
    }

    if (this.activePanel === 'time') {
      this.closeTime();
      return;
    }

    this.activePanel = null;
  }

  closeTime(): void {
    if (this.isTimeClosing) {
      return;
    }

    this.isTimeClosing = true;
    window.setTimeout(() => {
      this.activePanel = null;
      this.isTimeClosing = false;
    }, 220);
  }

  selectDeliveryDay(index: number): void {
    this.selectedDayIndex = index;
    this.selectedTimeSlot = this.timeSlots[0];
  }

  confirmDeliveryTime(): void {
    const day = this.deliveryDays[this.selectedDayIndex];
    this.confirmedTimeSlot = `${day.label}, ${this.selectedTimeSlot}`;
    this.closeTime();
  }

  closeLocation(): void {
    if (this.isLocationClosing) {
      return;
    }

    this.isLocationClosing = true;
    window.setTimeout(() => {
      this.activePanel = null;
      this.isLocationClosing = false;
      this.locationSearch = '';
      this.locationStatus = '';
    }, 220);
  }

  closeCart(): void {
    if (this.isCartClosing) {
      return;
    }

    this.isCartClosing = true;
    window.setTimeout(() => {
      this.activePanel = null;
      this.isCartClosing = false;
    }, 460);
  }


  chooseLocation(location: string): void {
    this.selectedLocation = location;
    this.locationSearch = location;
    this.closeLocation();
  }

  searchLocation(): void {
    const query = this.locationSearch.trim();
    if (!query) {
      this.locationStatus = 'Enter a street, postal code or city.';
      return;
    }

    this.chooseLocation(this.filteredLocations[0] || query);
  }

  locateMe(): void {
    this.locationStatus = 'Finding your location…';

    if (!navigator.geolocation) {
      this.locationStatus = 'Location services are not supported by this browser.';
      return;
    }

    navigator.geolocation.getCurrentPosition(
      () => this.chooseLocation('Current location'),
      () => {
        this.locationStatus = 'Unable to access your location. Please search instead.';
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  chooseLanguage(code: string): void {
    this.selectedLanguage = code;
    this.closePanel();
  }

  async copyOfferCode(code: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = code;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      textArea.remove();
    }

    this.copiedOfferCode = true;
    window.clearTimeout(this.copyFeedbackTimer);
    this.copyFeedbackTimer = window.setTimeout(() => {
      this.copiedOfferCode = false;
    }, 2000);
  }

  refreshHome(): void {
    window.location.href = '/';
  }
}
