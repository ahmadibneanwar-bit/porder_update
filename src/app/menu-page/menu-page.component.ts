import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CartProduct, CartService } from '../cart.service';

interface MenuItem extends CartProduct { description: string; image: string; }
interface MenuCategory { id: string; name: string; items: MenuItem[]; }

@Component({ selector: 'app-menu-page', templateUrl: './menu-page.component.html' })
export class MenuPageComponent implements AfterViewInit, OnDestroy {
  @ViewChild('categoryScroller') categoryScroller?: ElementRef<HTMLElement>;
  @ViewChild('categoryToolbar') categoryToolbar?: ElementRef<HTMLElement>;
  searchQuery = '';
  activeCategory = 'popular';
  canScrollLeft = false;
  canScrollRight = false;
  fulfilment: 'delivery' | 'pickup' | 'table-booking' = 'delivery';
  animatingItemId: string | null = null;
  selectedItem: MenuItem | null = null;
  selectedVariation: string | null = null;
  selectedWithout: string[] = [];
  toppingQuantities: Record<string, number> = {};
  showVariations = true;
  showWithout = true;
  showToppings = true;
  modalQuantity = 1;
  specialInstructions = '';
  private scrollingToCategory: string | null = null;
  private scrollNavigationTimeout?: ReturnType<typeof setTimeout>;

  readonly variations = [
    { name: 'Small', priceDifference: 0 },
    { name: 'Medium', priceDifference: 40 },
    { name: 'Large', priceDifference: 70 }
  ];

  readonly withoutOptions = ['Tomat', 'Agurk', 'Løk', 'Salat', 'Dressing'];
  readonly toppingOptions = ['Tomat', 'Agurk', 'Løk', 'Salat', 'Dressing'];
  readonly toppingPrice = 7;

  readonly categories: MenuCategory[] = [
    { id: 'popular', name: 'Popular', items: [
      { id: 'salmon-combo', name: 'Salmon Combo', description: '8 salmon maki, 4 nigiri and wakame salad.', price: 219, image: '🍣' },
      { id: 'crispy-chicken', name: 'Crispy Chicken Roll', description: 'Crispy chicken, avocado, cucumber and spicy mayo.', price: 149, image: '🥢' },
      { id: 'poke-bowl', name: 'Salmon Poke Bowl', description: 'Fresh salmon, rice, edamame, mango and sesame.', price: 189, image: '🥗' },
      { id: 'tempura-deluxe', name: 'Tempura Deluxe Roll', description: 'Crispy prawn, avocado, salmon and sweet chilli mayo.', price: 179, image: '🍤' },
      { id: 'spicy-tuna-bowl', name: 'Spicy Tuna Bowl', description: 'Tuna, sushi rice, cucumber, avocado and spicy sauce.', price: 199, image: '🍚' },
      { id: 'veggie-combo', name: 'Veggie Combo', description: 'A colourful selection of avocado, cucumber and tofu rolls.', price: 169, image: '🥑' }
    ]},
    { id: 'bosu-boxes', name: 'BoSu Boxes', items: [
      { id: 'bosu-box', name: 'BoSu Signature Box', description: 'A chef-selected mix of 18 premium sushi pieces.', price: 329, image: '🍱' },
      { id: 'salmon-lovers-box', name: 'Salmon Lovers Box', description: 'Twenty pieces of salmon maki, nigiri and sashimi.', price: 369, image: '🍣' },
      { id: 'party-box', name: 'Party Box', description: 'A generous 40-piece mix made for sharing.', price: 649, image: '🎉' },
      { id: 'vegan-box', name: 'Vegan Box', description: 'Eighteen plant-based pieces with tofu and fresh vegetables.', price: 289, image: '🌱' }
    ]},
    { id: 'value-meals', name: 'Good value meals', items: [
      { id: 'maki-meal', name: 'Maki Meal', description: 'Two classic rolls with miso soup.', price: 199, image: '🍜' },
      { id: 'family-meal', name: 'Family Meal', description: 'A generous 32-piece selection for sharing.', price: 499, image: '🥡' },
      { id: 'lunch-combo', name: 'Lunch Combo', description: 'Eight maki pieces, two nigiri and a soft drink.', price: 159, image: '🍱' },
      { id: 'student-meal', name: 'Student Meal', description: 'Crispy chicken roll with edamame and dipping sauce.', price: 139, image: '🥢' }
    ]},
    { id: 'starters', name: 'Starters', items: [
      { id: 'gyoza', name: 'Chicken Gyoza', description: 'Five fried dumplings with ponzu dipping sauce.', price: 89, image: '🥟' },
      { id: 'edamame', name: 'Sea Salt Edamame', description: 'Steamed soybeans finished with sea salt.', price: 59, image: '🫛' },
      { id: 'vegetable-spring-rolls', name: 'Vegetable Spring Rolls', description: 'Four crispy rolls served with sweet chilli sauce.', price: 79, image: '🥠' },
      { id: 'prawn-tempura', name: 'Prawn Tempura', description: 'Four crispy prawns with Japanese dipping sauce.', price: 109, image: '🍤' },
      { id: 'wakame-salad', name: 'Wakame Salad', description: 'Seasoned seaweed with sesame seeds and chilli.', price: 69, image: '🥗' }
    ]},
    { id: 'classic-maki', name: 'Classic Maki Roll', items: [
      { id: 'salmon-maki', name: 'Salmon Maki', description: 'Eight pieces with salmon, avocado and sesame.', price: 119, image: '🍣' },
      { id: 'avocado-maki', name: 'Avocado Maki', description: 'Eight pieces with avocado and cucumber.', price: 99, image: '🥑' },
      { id: 'tuna-maki', name: 'Tuna Maki', description: 'Eight pieces with fresh tuna, cucumber and sesame.', price: 129, image: '🐟' },
      { id: 'california-maki', name: 'California Maki', description: 'Crabstick, avocado, cucumber and tobiko.', price: 119, image: '🦀' },
      { id: 'tofu-maki', name: 'Crispy Tofu Maki', description: 'Crispy tofu, avocado, carrot and teriyaki.', price: 109, image: '🌱' }
    ]},
    { id: 'special-maki', name: 'Special Maki Roll', items: [
      { id: 'dragon-roll', name: 'Dragon Roll', description: 'Prawn tempura, avocado, chilli and teriyaki.', price: 179, image: '🐉' },
      { id: 'rainbow-roll', name: 'Rainbow Roll', description: 'Salmon, tuna, avocado and crabstick.', price: 189, image: '🌈' },
      { id: 'flamed-salmon-roll', name: 'Flamed Salmon Roll', description: 'Torched salmon, avocado, cream cheese and teriyaki.', price: 189, image: '🔥' },
      { id: 'spicy-tuna-roll', name: 'Spicy Tuna Roll', description: 'Tuna, avocado, cucumber, chilli and spicy mayo.', price: 179, image: '🌶️' },
      { id: 'surf-turf-roll', name: 'Surf & Turf Roll', description: 'Beef, tempura prawn, avocado and garlic sauce.', price: 199, image: '🥩' }
    ]},
    { id: 'nigiri', name: 'Nigiri', items: [
      { id: 'salmon-nigiri', name: 'Salmon Nigiri', description: 'Two pieces of fresh salmon over seasoned sushi rice.', price: 69, image: '🍣' },
      { id: 'tuna-nigiri', name: 'Tuna Nigiri', description: 'Two pieces of fresh tuna over seasoned sushi rice.', price: 79, image: '🐟' },
      { id: 'prawn-nigiri', name: 'Prawn Nigiri', description: 'Two cooked prawns over seasoned sushi rice.', price: 69, image: '🍤' },
      { id: 'avocado-nigiri', name: 'Avocado Nigiri', description: 'Two slices of avocado over seasoned sushi rice.', price: 59, image: '🥑' }
    ]},
    { id: 'sashimi', name: 'Sashimi', items: [
      { id: 'salmon-sashimi', name: 'Salmon Sashimi', description: 'Six slices of premium fresh salmon.', price: 139, image: '🐟' },
      { id: 'tuna-sashimi', name: 'Tuna Sashimi', description: 'Six slices of premium fresh tuna.', price: 159, image: '🐟' },
      { id: 'mixed-sashimi', name: 'Mixed Sashimi', description: 'Ten chef-selected slices of salmon and tuna.', price: 229, image: '🍣' }
    ]},
    { id: 'sides', name: 'Sides & Sauces', items: [
      { id: 'miso-soup', name: 'Miso Soup', description: 'Traditional soup with tofu, wakame and spring onion.', price: 49, image: '🍲' },
      { id: 'sushi-rice', name: 'Sushi Rice', description: 'A side portion of seasoned Japanese rice.', price: 39, image: '🍚' },
      { id: 'spicy-mayo', name: 'Spicy Mayo', description: 'Creamy mayonnaise with a mild chilli kick.', price: 19, image: '🌶️' },
      { id: 'teriyaki-sauce', name: 'Teriyaki Sauce', description: 'Sweet and savoury Japanese teriyaki sauce.', price: 19, image: '🥣' }
    ]},
    { id: 'drinks', name: 'Drinks', items: [
      { id: 'sparkling-water', name: 'Sparkling Water', description: 'Chilled sparkling mineral water, 500 ml.', price: 39, image: '🥤' },
      { id: 'still-water', name: 'Still Water', description: 'Chilled still mineral water, 500 ml.', price: 35, image: '💧' },
      { id: 'coca-cola', name: 'Coca-Cola', description: 'Classic Coca-Cola, served chilled.', price: 39, image: '🥤' },
      { id: 'mango-juice', name: 'Mango Juice', description: 'Sweet tropical mango juice, served chilled.', price: 45, image: '🥭' },
      { id: 'green-tea', name: 'Japanese Green Tea', description: 'Refreshing unsweetened green tea.', price: 39, image: '🍵' }
    ]},
    { id: 'desserts', name: 'Desserts', items: [
      { id: 'mango-mochi', name: 'Mango Mochi', description: 'Two soft rice cakes filled with mango ice cream.', price: 69, image: '🥭' },
      { id: 'chocolate-mochi', name: 'Chocolate Mochi', description: 'Two soft rice cakes filled with chocolate ice cream.', price: 69, image: '🍫' },
      { id: 'matcha-cheesecake', name: 'Matcha Cheesecake', description: 'Creamy cheesecake finished with Japanese matcha.', price: 79, image: '🍰' }
    ]}
  ];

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
  get configuredUnitPrice(): number {
    if (!this.selectedItem) return 0;
    const toppingTotal = Object.values(this.toppingQuantities).reduce((total, quantity) => total + quantity * this.toppingPrice, 0);
    return this.variationPrice(this.selectedVariation) + toppingTotal;
  }
  variationPrice(variationName: string | null): number {
    if (!this.selectedItem) return 0;
    const variation = this.variations.find(option => option.name === variationName);
    return this.selectedItem.price + (variation?.priceDifference ?? 0);
  }
  openItem(item: MenuItem): void {
    this.selectedItem = item;
    this.selectedVariation = null;
    this.selectedWithout = [];
    this.toppingQuantities = {};
    this.showVariations = true;
    this.showWithout = true;
    this.showToppings = true;
    this.modalQuantity = 1;
    this.specialInstructions = '';
    document.body.style.overflow = 'hidden';
  }
  closeItem(): void {
    this.selectedItem = null;
    document.body.style.overflow = '';
  }
  selectVariation(variationName: string): void {
    this.selectedVariation = variationName;
    window.setTimeout(() => { this.showVariations = false; }, 160);
  }
  toggleWithout(option: string): void {
    this.selectedWithout = this.selectedWithout.includes(option)
      ? this.selectedWithout.filter(selected => selected !== option)
      : [...this.selectedWithout, option];
  }
  toggleTopping(option: string): void {
    if (this.toppingQuantities[option]) {
      const { [option]: removed, ...remaining } = this.toppingQuantities;
      this.toppingQuantities = remaining;
    } else {
      this.toppingQuantities = { ...this.toppingQuantities, [option]: 1 };
    }
  }
  changeToppingQuantity(option: string, change: number): void {
    const nextQuantity = (this.toppingQuantities[option] ?? 0) + change;
    if (nextQuantity <= 0) {
      const { [option]: removed, ...remaining } = this.toppingQuantities;
      this.toppingQuantities = remaining;
      return;
    }
    this.toppingQuantities = { ...this.toppingQuantities, [option]: nextQuantity };
  }
  get selectedToppingsDescription(): string {
    return this.toppingOptions
      .filter(option => this.toppingQuantities[option])
      .map(option => `${option} x${this.toppingQuantities[option]}`)
      .join(', ');
  }
  addConfiguredItem(): void {
    const item = this.selectedItem;
    if (!item || !this.selectedVariation) return;
    const configuredItem: CartProduct = {
      ...item,
      id: `${item.id}-${this.selectedVariation}-${this.selectedWithout.join('-') || 'all'}-${this.selectedToppingsDescription || 'no-toppings'}`,
      baseId: item.id,
      price: this.configuredUnitPrice,
      instructions: this.specialInstructions.trim() || undefined,
      description: `${this.selectedVariation}${this.selectedWithout.length ? ' · Uten ' + this.selectedWithout.join(', ') : ''}${this.selectedToppingsDescription ? ' · Extra topping: ' + this.selectedToppingsDescription : ''}`
    };
    for (let count = 0; count < this.modalQuantity; count++) this.cart.add(configuredItem);
    this.animatingItemId = item.id;
    this.closeItem();
    window.setTimeout(() => {
      if (this.animatingItemId === item.id) this.animatingItemId = null;
    }, 420);
  }
  ngAfterViewInit(): void { setTimeout(() => this.updateScrollButtons()); }
  ngOnDestroy(): void {
    document.body.style.overflow = '';
    if (this.scrollNavigationTimeout) clearTimeout(this.scrollNavigationTimeout);
  }
  get visibleCategories(): MenuCategory[] {
    const query = this.searchQuery.trim().toLowerCase();
    if (!query) return this.categories;
    return this.categories.map(category => ({ ...category, items: category.items.filter(item =>
      item.name.toLowerCase().includes(query) || item.description.toLowerCase().includes(query)
    ) })).filter(category => category.items.length > 0);
  }
  scrollCategories(direction: -1 | 1): void { this.categoryScroller?.nativeElement.scrollBy({ left: direction * 320, behavior: 'smooth' }); }
  updateScrollButtons(): void {
    const scroller = this.categoryScroller?.nativeElement;
    if (!scroller) return;
    this.canScrollLeft = scroller.scrollLeft > 2;
    this.canScrollRight = scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 2;
  }
  goToCategory(categoryId: string): void {
    this.activeCategory = categoryId;
    this.scrollingToCategory = categoryId;
    if (this.scrollNavigationTimeout) clearTimeout(this.scrollNavigationTimeout);
    document.getElementById(`category-${categoryId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Prevent the scroll spy from selecting each section that the smooth scroll
    // passes on its way to the requested category.
    this.scrollNavigationTimeout = setTimeout(() => {
      this.scrollingToCategory = null;
    }, 1200);
  }
  private revealActiveCategory(categoryId: string): void {
    const scroller = this.categoryScroller?.nativeElement;
    const button = scroller?.querySelector<HTMLButtonElement>(`[data-category-id="${categoryId}"]`);
    if (!scroller || !button) return;
    const targetLeft = button.offsetLeft - (scroller.clientWidth - button.offsetWidth) / 2;
    scroller.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }
  @HostListener('window:scroll') onPageScroll(): void {
    if (this.selectedItem) return;
    const visible = this.visibleCategories;
    if (!visible.length) return;
    const toolbarBottom = (this.categoryToolbar?.nativeElement.getBoundingClientRect().bottom ?? 0) + 1;
    // Select an approaching section as soon as its heading is clearly visible,
    // instead of waiting for it to pass underneath the sticky toolbar.
    const activationLine = toolbarBottom + 48;

    if (this.scrollingToCategory) {
      const target = document.getElementById(`category-${this.scrollingToCategory}`);
      const reachedTarget = target && Math.abs(target.getBoundingClientRect().top - toolbarBottom) <= 8;
      const reachedPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      if (!reachedTarget && !reachedPageEnd) return;
      this.scrollingToCategory = null;
      if (this.scrollNavigationTimeout) clearTimeout(this.scrollNavigationTimeout);
    }

    let current = visible[0].id;
    for (const category of visible) {
      const section = document.getElementById(`category-${category.id}`);
      if (section && section.getBoundingClientRect().top <= activationLine) current = category.id;
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) current = visible[visible.length - 1].id;
    if (current !== this.activeCategory) {
      this.activeCategory = current;
      this.revealActiveCategory(current);
    }
  }
  @HostListener('window:resize') onResize(): void { this.updateScrollButtons(); }
  @HostListener('document:keydown.escape') onEscape(): void { if (this.selectedItem) this.closeItem(); }
}
