import { Injectable } from '@angular/core';

export interface CartProduct { id: string; baseId?: string; name: string; price: number; description?: string; image?: string; instructions?: string; }
export interface CartLine extends CartProduct { quantity: number; }

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly storageKey = 'finora-cart-items';
  readonly items: CartLine[] = [];

  constructor() {
    this.restoreCart();
  }

  get itemCount(): number { return this.items.reduce((count, item) => count + item.quantity, 0); }
  get total(): number { return this.items.reduce((total, item) => total + item.price * item.quantity, 0); }
  quantityFor(productId: string): number { return this.items.filter(item => item.id === productId || item.baseId === productId).reduce((total, item) => total + item.quantity, 0); }
  add(product: CartProduct): void {
    const existing = this.items.find(item => item.id === product.id);
    if (existing) { existing.quantity += 1; } else { this.items.push({ ...product, quantity: 1 }); }
    this.saveCart();
  }
  decrease(productId: string): void {
    const index = this.items.findIndex(item => item.id === productId);
    if (index === -1) return;
    if (this.items[index].quantity > 1) this.items[index].quantity -= 1;
    else this.items.splice(index, 1);
    this.saveCart();
  }
  updateInstructions(productId: string, instructions: string): void {
    const item = this.items.find(line => line.id === productId);
    if (item) {
      item.instructions = instructions.trim() || undefined;
      this.saveCart();
    }
  }

  clear(): void {
    this.items.splice(0, this.items.length);
    this.saveCart();
  }

  private restoreCart(): void {
    try {
      const storedItems: unknown = JSON.parse(localStorage.getItem(this.storageKey) ?? '[]');
      if (!Array.isArray(storedItems)) return;

      const validItems = storedItems.filter((item): item is CartLine => {
        if (!item || typeof item !== 'object') return false;
        const line = item as Partial<CartLine>;
        return typeof line.id === 'string'
          && typeof line.name === 'string'
          && typeof line.price === 'number'
          && Number.isFinite(line.price)
          && typeof line.quantity === 'number'
          && Number.isInteger(line.quantity)
          && line.quantity > 0;
      });

      this.items.push(...validItems);
    } catch {
      // Ignore unavailable storage or malformed legacy cart data.
    }
  }

  private saveCart(): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    } catch {
      // The cart still works in memory when browser storage is unavailable.
    }
  }
}
