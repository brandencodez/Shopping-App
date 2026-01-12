import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CartService, CartItem, Product } from './services/cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  products: Product[] = [];
  editingProduct: Product | null = null;

  name = '';
  price = 0;
  description = '';

  cartItems: CartItem[] = [];
  showCart = false;

  // Simple notification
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

  saveProducts(): void {
    if (!this.isBrowser()) return;
    localStorage.setItem('products', JSON.stringify(this.products));
  }

  // CREATE: Add a new product
  // UPDATE: Edit an existing product
  saveProduct(): void {
    if (!this.name.trim() || this.price <= 0) return;

    if (this.editingProduct) {

      // UPDATE logic
      const index = this.products.findIndex(p => p.id === this.editingProduct!.id);
      if (index !== -1) {
        this.products[index] = {
          ...this.editingProduct,
          name: this.name,
          price: this.price,
          description: this.description
        };
      }
      this.editingProduct = null;
    } else {

      // CREATE logic
      const newProduct: Product = {
        id: Date.now(),
        name: this.name.trim(),
        price: this.price,
        description: this.description.trim()
      };
      this.products.push(newProduct);
    }

    this.saveProducts();
    this.resetForm();
  }

  // UPDATE: Prepare product for editing (pre-fill form)
  editProduct(product: Product): void {
    this.editingProduct = { ...product };
    this.name = product.name;
    this.price = product.price;
    this.description = product.description;
  }

  // DELETE: Remove a product by ID
  deleteProduct(id: number): void {
    this.products = this.products.filter(p => p.id !== id);
    this.saveProducts();
    if (this.editingProduct?.id === id) {
      this.resetForm();
    }
  }

  resetForm(): void {
    this.name = '';
    this.price = 0;
    this.description = '';
    this.editingProduct = null;
  }

  // === CART METHODS ===
  updateCart(): void {
    this.cartItems = this.cartService.getCart();
  }

  // CREATE: Add item to cart
  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.updateCart();
    this.showNotification(`Added ${product.name} to cart`);
  }

  // UPDATE: Increase- decrease cart item quantity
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
 
  //  DELETE: Remove item from cart
  removeCartItem(id: number): void {
    const item = this.cartItems.find(i => i.id === id);
    if (item) {
      this.cartService.removeFromCart(id);
      this.updateCart();
      this.showNotification(`Removed ${item.name} from cart`);
    }
  }
  // DELETE: Clear entire cart on order placement
  placeOrder(): void {
    if (this.cartItems.length === 0) return;
    this.showNotification('Order placed! Thank you!');
    this.cartService.clearCart();
    this.updateCart();
    this.showCart = false;
  }

  private showNotification(message: string): void {
    this.notificationMessage = message;
    setTimeout(() => {
      this.notificationMessage = '';
    }, 2000);
  }


  get cartTotalQuantity(): number {
    return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  get subtotal(): number {
    return this.cartService.getSubtotal();
  }

  get tax(): number {
    return this.cartService.getTax();
  }

  get shipping(): number {
    return this.cartService.getShipping();
  }

  get total(): number {
    return this.cartService.getTotal();
  }
}