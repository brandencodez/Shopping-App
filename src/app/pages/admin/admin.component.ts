import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Product } from '../../services/cart.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  products: Product[] = [];
  editingProduct: Product | null = null;
  name = '';
  price = 0;
  description = '';

  ngOnInit(): void {
    this.loadProducts();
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
}