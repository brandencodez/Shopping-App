import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CartService, CartItem, Product } from '../../services/cart.service';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';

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

  constructor(
    private cartService: CartService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.loadProducts(); // From JSON Server
    this.updateCart();   // From localStorage (cart is per-user)
  }

  // Load from API, not localStorage
  loadProducts(): void {
    this.productService.getProducts().subscribe(products => {
      // Ensure all IDs are numbers (JSON Server sometimes returns strings)
      this.products = products.map(p => ({
        ...p,
        id: Number(p.id)
      }));
    });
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