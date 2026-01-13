import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CartService, CartItem, Product } from '../../services/cart.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './shop.component.html',
  styleUrl: './shop.component.css'
})
export class ShopComponent implements OnInit {
  products: Product[] = [];
  cartItems: CartItem[] = [];
  showCart = false;
  notificationMessage = '';

  constructor(private cartService: CartService) {}

  ngOnInit(): void {
    this.loadProducts();
    this.updateCart();
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  loadProducts(): void {
    if (!this.isBrowser()) {
      this.products = [];
      return;
    }
    const stored = localStorage.getItem('products');
    try {
      this.products = stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to parse products', e);
      this.products = [];
    }
  }

  updateCart(): void {
    this.cartItems = this.cartService.getCart();
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.updateCart();
    this.showNotification(`Added ${product.name} to cart`);
  }

  increaseQuantity(id: number): void {
    const item = this.cartItems.find(i => i.id === id);
    if (item) this.cartService.updateQuantity(id, item.quantity + 1);
    this.updateCart();
  }

  decreaseQuantity(id: number): void {
    const item = this.cartItems.find(i => i.id === id);
    if (item) this.cartService.updateQuantity(id, item.quantity - 1);
    this.updateCart();
  }

  removeCartItem(id: number): void {
    const item = this.cartItems.find(i => i.id === id);
    if (item) {
      this.cartService.removeFromCart(id);
      this.updateCart();
      this.showNotification(`Removed ${item.name} from cart`);
    }
  }

  placeOrder(): void {
    if (this.cartItems.length === 0) return;
    this.showNotification('Order placed! Thank you!');
    this.cartService.clearCart();
    this.updateCart();
    this.showCart = false;
  }

  private showNotification(message: string): void {
    this.notificationMessage = message;
    setTimeout(() => this.notificationMessage = '', 2000);
  }

  get cartTotalQuantity(): number {
    return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  get subtotal(): number { return this.cartService.getSubtotal(); }
  get tax(): number { return this.cartService.getTax(); }
  get total(): number { return this.cartService.getTotal(); }
}