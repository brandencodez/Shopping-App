import { Injectable } from '@angular/core';

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
}

export interface CartItem extends Product {
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cart: CartItem[] = [];
  private readonly STORAGE_KEY = 'shopping_cart';

  constructor() {
    this.loadCart();
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  private loadCart(): void {
    if (!this.isBrowser()) return;
    const stored = localStorage.getItem(this.STORAGE_KEY);
    this.cart = stored ? JSON.parse(stored) : [];
  }

  private saveCart(): void {
    if (!this.isBrowser()) return;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.cart));
  }

  // READ: Return a copy of current cart items
  getCart(): CartItem[] {
    return [...this.cart];
  }

  //  CREATE: Add a new product to cart (or increment if exists)
  addToCart(product: Product): void {
    const existing = this.cart.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.cart.push({ ...product, quantity: 1 });
    }
    this.saveCart();
  }

  //  UPDATE: Set new quantity for a cart item
  updateQuantity(id: number, quantity: number): void {
    if (quantity < 1) {
      this.removeFromCart(id);
      return;
    }
    const item = this.cart.find(item => item.id === id);
    if (item) {
      item.quantity = quantity;
      this.saveCart();
    }
  }

  // DELETE: Remove an item from cart by ID
  removeFromCart(id: number): void {
    this.cart = this.cart.filter(item => item.id !== id);
    this.saveCart();
  }

  //  DELETE: Clear entire cart
  clearCart(): void {
    this.cart = [];
    this.saveCart();
  }

  // READ: Calculate subtotal, tax, shipping, and total
  getSubtotal(): number {
    return this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  getTax(taxRate: number = 0.03): number {
    return parseFloat((this.getSubtotal() * taxRate).toFixed(2));
  }

  getShipping(flatRate: number = 0.0): number {
    return this.cart.length > 0 ? flatRate : 0;
  }

  getTotal(taxRate: number = 0.03, shipping: number = 0.0): number {
    return parseFloat(
      (this.getSubtotal() + this.getTax(taxRate) + this.getShipping(shipping)).toFixed(2)
    );
  }
}