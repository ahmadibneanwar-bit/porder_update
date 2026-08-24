import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CartService } from '../cart.service';

@Component({
  selector: 'app-checkout-page',
  templateUrl: './checkout-page.component.html',
  styleUrls: ['./checkout-page.component.scss']
})
export class CheckoutPageComponent {
  readonly countries = [
    { name: 'Afghanistan', code: '+93', flag: '🇦🇫' }, { name: 'Åland Islands', code: '+358', flag: '🇦🇽' },
    { name: 'Albania', code: '+355', flag: '🇦🇱' }, { name: 'Algeria', code: '+213', flag: '🇩🇿' },
    { name: 'American Samoa', code: '+1684', flag: '🇦🇸' }, { name: 'Andorra', code: '+376', flag: '🇦🇩' },
    { name: 'Angola', code: '+244', flag: '🇦🇴' }, { name: 'Argentina', code: '+54', flag: '🇦🇷' },
    { name: 'Australia', code: '+61', flag: '🇦🇺' }, { name: 'Austria', code: '+43', flag: '🇦🇹' },
    { name: 'Azerbaijan', code: '+994', flag: '🇦🇿' }, { name: 'Bangladesh', code: '+880', flag: '🇧🇩' },
    { name: 'Belgium', code: '+32', flag: '🇧🇪' }, { name: 'Brazil', code: '+55', flag: '🇧🇷' },
    { name: 'Canada', code: '+1', flag: '🇨🇦' }, { name: 'China', code: '+86', flag: '🇨🇳' },
    { name: 'Denmark', code: '+45', flag: '🇩🇰' }, { name: 'Finland', code: '+358', flag: '🇫🇮' },
    { name: 'France', code: '+33', flag: '🇫🇷' }, { name: 'Germany', code: '+49', flag: '🇩🇪' },
    { name: 'India', code: '+91', flag: '🇮🇳' }, { name: 'Ireland', code: '+353', flag: '🇮🇪' },
    { name: 'Italy', code: '+39', flag: '🇮🇹' }, { name: 'Japan', code: '+81', flag: '🇯🇵' },
    { name: 'Netherlands', code: '+31', flag: '🇳🇱' }, { name: 'New Zealand', code: '+64', flag: '🇳🇿' },
    { name: 'Norway', code: '+47', flag: '🇳🇴' }, { name: 'Pakistan', code: '+92', flag: '🇵🇰' },
    { name: 'Poland', code: '+48', flag: '🇵🇱' }, { name: 'Portugal', code: '+351', flag: '🇵🇹' },
    { name: 'Saudi Arabia', code: '+966', flag: '🇸🇦' }, { name: 'South Africa', code: '+27', flag: '🇿🇦' },
    { name: 'Spain', code: '+34', flag: '🇪🇸' }, { name: 'Sweden', code: '+46', flag: '🇸🇪' },
    { name: 'Switzerland', code: '+41', flag: '🇨🇭' }, { name: 'Turkey', code: '+90', flag: '🇹🇷' },
    { name: 'United Arab Emirates', code: '+971', flag: '🇦🇪' }, { name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
    { name: 'United States', code: '+1', flag: '🇺🇸' }
  ];
  fulfilment: 'delivery' | 'pickup' = 'delivery';
  paymentMethod: 'vipps' | 'card' | 'cash' | null = null;
  customerName = '';
  customerPhone = '';
  customerEmail = '';
  orderComment = '';
  deliveryInstructions = '';
  placingOrder = false;
  promoCode = '';
  countryCode = '+47';
  countrySearch = '';
  countrySelectorOpen = false;
  readonly deliveryFee = 49;
  deliveryLocationModalOpen = false;
  deliveryLocationSearch = '';
  selectedDeliveryLocation = '';
  confirmedDeliveryLocation = '';
  deliveryLocationSuggestions: Array<{ display_name: string; lat: string; lon: string }> = [];
  deliveryLocationSearching = false;
  deliveryMapUrl: SafeResourceUrl;
  private deliveryLocationSearchTimer?: number;
  editingInstructionId: string | null = null;
  instructionDraft = '';
  pickupModalOpen = false;
  pickupDatePickerOpen = false;
  pickupTimePickerOpen = false;
  selectedPickupTime = '13:00';
  selectedPickupHour = 13;
  selectedPickupMinute = 0;
  confirmedPickupSlot = 'About 15 minutes';
  readonly pickupToday = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  readonly pickupMinDate = this.toDateInputValue(this.pickupToday);
  selectedPickupDateValue = this.pickupMinDate;
  pickupViewDate = new Date(this.pickupToday.getFullYear(), this.pickupToday.getMonth(), 1);
  selectedPickupDate = this.pickupToday;
  readonly pickupWeekDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  readonly pickupTimes = ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30'];
  readonly pickupHours = Array.from({ length: 24 }, (_, index) => index);
  readonly pickupMinutes = Array.from({ length: 60 }, (_, index) => index);

  constructor(public cart: CartService, route: ActivatedRoute, private router: Router, private sanitizer: DomSanitizer) {
    this.fulfilment = route.snapshot.queryParamMap.get('pickup') === 'active' ? 'pickup' : 'delivery';
    this.deliveryMapUrl = this.createDeliveryMapUrl('Oslo, Norway');
  }

  get checkoutTotal(): number {
    return this.cart.total + (this.fulfilment === 'delivery' ? this.deliveryFee : 0);
  }

  openDeliveryLocation(): void {
    this.deliveryLocationSearch = this.confirmedDeliveryLocation;
    this.selectedDeliveryLocation = this.confirmedDeliveryLocation;
    this.deliveryMapUrl = this.createDeliveryMapUrl(this.confirmedDeliveryLocation || 'Oslo, Norway');
    this.deliveryLocationModalOpen = true;
  }

  closeDeliveryLocation(): void {
    this.deliveryLocationModalOpen = false;
    this.deliveryLocationSuggestions = [];
    window.clearTimeout(this.deliveryLocationSearchTimer);
  }

  queueDeliveryLocationSuggestions(): void {
    window.clearTimeout(this.deliveryLocationSearchTimer);
    const query = this.deliveryLocationSearch.trim();
    if (query.length < 3) {
      this.deliveryLocationSuggestions = [];
      return;
    }
    this.deliveryLocationSearchTimer = window.setTimeout(() => {
      void this.loadDeliveryLocationSuggestions();
    }, 350);
  }

  async searchDeliveryLocation(): Promise<void> {
    const location = this.deliveryLocationSearch.trim();
    if (!location) return;
    await this.loadDeliveryLocationSuggestions();
    if (this.deliveryLocationSuggestions.length) {
      this.selectDeliveryLocationSuggestion(this.deliveryLocationSuggestions[0]);
      return;
    }
    this.selectDeliveryLocation(location);
  }

  selectDeliveryLocationSuggestion(suggestion: { display_name: string; lat: string; lon: string }): void {
    this.selectDeliveryLocation(suggestion.display_name);
  }

  private selectDeliveryLocation(location: string): void {
    this.deliveryLocationSearch = location;
    this.selectedDeliveryLocation = location;
    this.deliveryLocationSuggestions = [];
    this.deliveryMapUrl = this.createDeliveryMapUrl(location);
  }

  private async loadDeliveryLocationSuggestions(): Promise<void> {
    const query = this.deliveryLocationSearch.trim();
    if (query.length < 3) return;
    this.deliveryLocationSearching = true;
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&q=${encodeURIComponent(query)}`;
      const response = await fetch(url, { headers: { 'Accept-Language': 'en' } });
      if (!response.ok) throw new Error('Location search failed');
      const results: unknown = await response.json();
      if (this.deliveryLocationSearch.trim() !== query) return;
      this.deliveryLocationSuggestions = Array.isArray(results)
        ? results.slice(0, 5).filter(result => result && typeof result.display_name === 'string')
        : [];
    } catch {
      this.deliveryLocationSuggestions = [];
    } finally {
      this.deliveryLocationSearching = false;
    }
  }

  confirmDeliveryLocation(): void {
    if (!this.selectedDeliveryLocation) return;
    this.confirmedDeliveryLocation = this.selectedDeliveryLocation;
    this.closeDeliveryLocation();
  }

  private createDeliveryMapUrl(location: string): SafeResourceUrl {
    const url = `https://maps.google.com/maps?q=${encodeURIComponent(location)}&z=15&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  placeOrder(form: NgForm): void {
    if (form.invalid || (this.fulfilment === 'delivery' && !this.confirmedDeliveryLocation) || this.placingOrder) {
      form.control.markAllAsTouched();
      return;
    }

    this.placingOrder = true;
    const order = {
      orderNumber: `FIN-${Date.now().toString().slice(-8)}`,
      placedAt: new Date().toISOString(),
      fulfilment: this.fulfilment,
      customer: {
        name: this.customerName.trim(),
        phone: `${this.countryCode} ${this.customerPhone.trim()}`,
        email: this.customerEmail.trim()
      },
      comment: this.orderComment.trim(),
      deliveryLocation: this.fulfilment === 'delivery' ? this.confirmedDeliveryLocation : null,
      deliveryInstructions: this.fulfilment === 'delivery' ? this.deliveryInstructions.trim() : null,
      pickupSlot: this.fulfilment === 'pickup' ? this.confirmedPickupSlot : null,
      paymentMethod: this.paymentMethod,
      items: this.cart.items.map(item => ({ ...item })),
      subtotal: this.cart.total,
      deliveryFee: this.fulfilment === 'delivery' ? this.deliveryFee : 0,
      total: this.checkoutTotal
    };

    window.setTimeout(() => {
      localStorage.setItem('finora-last-order', JSON.stringify(order));
      this.cart.clear();
      void this.router.navigate(['/orders_detail']);
    }, 900);
  }

  get selectedCountry() {
    return this.countries.find(country => country.code === this.countryCode) ?? this.countries[26];
  }

  get filteredCountries() {
    const query = this.countrySearch.trim().toLowerCase();
    return query ? this.countries.filter(country => country.name.toLowerCase().includes(query) || country.code.includes(query)) : this.countries;
  }

  toggleCountrySelector(): void {
    this.countrySelectorOpen = !this.countrySelectorOpen;
    if (!this.countrySelectorOpen) this.countrySearch = '';
  }

  selectCountry(code: string): void {
    this.countryCode = code;
    this.countrySelectorOpen = false;
    this.countrySearch = '';
  }

  flagUrl(flag: string): string {
    const countryCode = [...flag].map(character => String.fromCharCode((character.codePointAt(0) ?? 127397) - 127397)).join('').toLowerCase();
    return `https://flagcdn.com/24x18/${countryCode}.png`;
  }

  editInstruction(itemId: string, instructions = ''): void {
    this.editingInstructionId = itemId;
    this.instructionDraft = instructions;
  }

  saveInstruction(itemId: string): void {
    this.cart.updateInstructions(itemId, this.instructionDraft);
    this.cancelInstructionEdit();
  }

  cancelInstructionEdit(): void {
    this.editingInstructionId = null;
    this.instructionDraft = '';
  }

  openPickupScheduler(): void {
    this.pickupModalOpen = true;
    this.pickupDatePickerOpen = false;
    this.pickupTimePickerOpen = false;
  }

  closePickupScheduler(): void {
    this.pickupModalOpen = false;
    this.pickupDatePickerOpen = false;
    this.pickupTimePickerOpen = false;
  }

  togglePickupDatePicker(): void {
    this.pickupDatePickerOpen = !this.pickupDatePickerOpen;
    this.pickupTimePickerOpen = false;
  }

  togglePickupTimePicker(): void {
    this.pickupTimePickerOpen = !this.pickupTimePickerOpen;
    this.pickupDatePickerOpen = false;
  }

  get pickupMonthLabel(): string {
    return this.pickupViewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  get pickupCalendarDays(): (Date | null)[] {
    const year = this.pickupViewDate.getFullYear();
    const month = this.pickupViewDate.getMonth();
    const leadingDays = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return [...Array.from({ length: leadingDays }, () => null), ...Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1))];
  }

  get canViewPreviousPickupMonth(): boolean {
    return this.pickupViewDate > new Date(this.pickupToday.getFullYear(), this.pickupToday.getMonth(), 1);
  }

  changePickupMonth(change: number): void {
    const next = new Date(this.pickupViewDate.getFullYear(), this.pickupViewDate.getMonth() + change, 1);
    const current = new Date(this.pickupToday.getFullYear(), this.pickupToday.getMonth(), 1);
    if (next >= current) this.pickupViewDate = next;
  }

  isPastPickupDate(date: Date): boolean {
    return date < this.pickupToday;
  }

  isSelectedPickupDate(date: Date): boolean {
    return date.toDateString() === this.selectedPickupDate.toDateString();
  }

  selectPickupDate(date: Date): void {
    if (!this.isPastPickupDate(date)) {
      this.selectedPickupDate = date;
      this.selectedPickupDateValue = this.toDateInputValue(date);
      this.pickupDatePickerOpen = false;
    }
  }

  get pickupDateInputLabel(): string {
    const month = `${this.selectedPickupDate.getMonth() + 1}`.padStart(2, '0');
    const day = `${this.selectedPickupDate.getDate()}`.padStart(2, '0');
    return `${month}/${day}/${this.selectedPickupDate.getFullYear()}`;
  }

  get pickupTimeInputLabel(): string {
    return `${`${this.selectedPickupHour}`.padStart(2, '0')}:${`${this.selectedPickupMinute}`.padStart(2, '0')}`;
  }

  updatePickupTime(): void {
    this.selectedPickupTime = this.pickupTimeInputLabel;
  }

  pickupDateLabel(date: Date): string {
    return date.toDateString() === this.pickupToday.toDateString()
      ? 'Today'
      : date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  private toDateInputValue(date: Date): string {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private pickupTimeLabel(time: string): string {
    const [hourValue, minute] = time.split(':').map(Number);
    return `${`${hourValue}`.padStart(2, '0')}:${`${minute}`.padStart(2, '0')}`;
  }

  confirmPickupSlot(): void {
    const [year, month, day] = this.selectedPickupDateValue.split('-').map(Number);
    this.selectedPickupDate = new Date(year, month - 1, day);
    this.confirmedPickupSlot = `${this.pickupDateLabel(this.selectedPickupDate)}, ${this.pickupTimeLabel(this.selectedPickupTime)}`;
    this.closePickupScheduler();
  }
}
