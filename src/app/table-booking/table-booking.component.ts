import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-table-booking',
  templateUrl: './table-booking.component.html',
  styleUrls: ['./table-booking.component.scss']
})
export class TableBookingComponent {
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
  readonly timeSlots = ['11:30', '12:00', '12:30', '13:00', '13:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'];
  readonly weekDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  readonly today = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  viewDate = new Date(this.today.getFullYear(), this.today.getMonth(), 1);
  name = '';
  countryCode = '+47';
  countrySearch = '';
  countrySelectorOpen = false;
  mobileNumber = '';
  email = '';
  numberOfPersons = 2;
  bookingDate = '';
  selectedTime = '';
  comments = '';
  reservationSubmitted = false;
  reservationLoading = false;

  constructor(private router: Router) {}

  get selectedCountry() {
    return this.countries.find(country => country.code === this.countryCode) ?? this.countries[26];
  }

  get filteredCountries() {
    const query = this.countrySearch.trim().toLowerCase();
    if (!query) return this.countries;
    return this.countries.filter(country => country.name.toLowerCase().includes(query) || country.code.includes(query));
  }

  flagUrl(flag: string): string {
    const countryCode = [...flag]
      .map(character => String.fromCharCode((character.codePointAt(0) ?? 127397) - 127397))
      .join('')
      .toLowerCase();
    return `https://flagcdn.com/24x18/${countryCode}.png`;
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

  goToMenu(fulfilment: 'delivery' | 'pickup'): void {
    this.router.navigate(['/menu'], {
      queryParams: fulfilment === 'pickup' ? { pickup: 'active' } : { delivery: 'active' }
    });
  }

  onDateChange(): void {
    this.selectedTime = '';
    this.reservationSubmitted = false;
  }

  get monthLabel(): string {
    return this.viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  get calendarDays(): (Date | null)[] {
    const year = this.viewDate.getFullYear();
    const month = this.viewDate.getMonth();
    const leadingEmptyDays = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return [
      ...Array.from({ length: leadingEmptyDays }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1))
    ];
  }

  get canViewPreviousMonth(): boolean {
    return this.viewDate > new Date(this.today.getFullYear(), this.today.getMonth(), 1);
  }

  changeMonth(change: number): void {
    const nextMonth = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() + change, 1);
    const currentMonth = new Date(this.today.getFullYear(), this.today.getMonth(), 1);
    if (nextMonth < currentMonth) return;
    this.viewDate = nextMonth;
  }

  isPastDate(date: Date): boolean {
    return date < this.today;
  }

  isSelectedDate(date: Date): boolean {
    return this.bookingDate === this.formatDate(date);
  }

  selectDate(date: Date): void {
    if (this.isPastDate(date)) return;
    this.bookingDate = this.formatDate(date);
    this.onDateChange();
  }

  private formatDate(date: Date): string {
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  reserveTable(): void {
    if (!this.name || !this.mobileNumber || !this.email || !this.numberOfPersons || !this.bookingDate || !this.selectedTime || this.reservationLoading) return;
    this.reservationSubmitted = true;
    this.reservationLoading = true;
    const booking = {
      orderNumber: `BOOK-${Date.now().toString().slice(-8)}`,
      placedAt: new Date().toISOString(),
      fulfilment: 'table-booking',
      customer: {
        name: this.name.trim(),
        phone: `${this.countryCode} ${this.mobileNumber.trim()}`,
        email: this.email.trim()
      },
      comment: this.comments.trim(),
      deliveryLocation: null,
      deliveryInstructions: null,
      pickupSlot: null,
      bookingDetails: {
        date: this.bookingDate,
        time: this.selectedTime,
        persons: this.numberOfPersons
      },
      paymentMethod: 'Not required',
      items: [],
      subtotal: 0,
      deliveryFee: 0,
      total: 0
    };
    window.setTimeout(() => {
      localStorage.setItem('finora-last-order', JSON.stringify(booking));
      void this.router.navigate(['/orders_detail']);
    }, 900);
  }
}
