import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Product } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';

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

  constructor(private productService: ProductService) {} 

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe(products => {
      // Ensure all IDs are numbers Convert any string IDs to numbers to prevent update/delete errors
      this.products = products.map(p => ({
        ...p,
        id: Number(p.id)
      }));
    });
  }

  saveProduct(): void {
  // Prevent empty name or invalid price
  if (!this.name.trim() || this.price <= 0) return;

  // Create product object with current form values
 
  const product: Product = {
    id: this.editingProduct?.id || Date.now(), // Keep existing ID when editing, generate new when creating
    name: this.name.trim(),
    price: this.price,
    description: this.description.trim()
  };

  if (this.editingProduct) {
    // UPDATE EXISTING PRODUCT
    // we send HTTP request to JSON Server API
    // Convert ID to number to prevent type mismatch errors
    this.productService.updateProduct(Number(this.editingProduct.id), product).subscribe({
      next: () => {
        // On success: Refresh product list from server and reset form
        this.loadProducts(); //Fetches fresh data from http://localhost:3000/products
        this.resetForm();
        console.log('Product updated!');
      },
      error: (err) => {
        console.error('Update failed:', err);
        alert('Failed to update product!');
      }
    });
  } else {
    // CREATE NEW PRODUCT
    //  send HTTP POST to JSON Server which handles storage
    // Remove ID for POST requests (let JSON Server handle it)
    // Create a new object without the id property to match NewProduct type
    const productWithoutId = {
      name: this.name.trim(),
      price: this.price,
      description: this.description.trim()
    };
    console.log('Creating product:', productWithoutId);
    this.productService.addProduct(productWithoutId).subscribe({
      next: () => {
        this.loadProducts(); // Ensures new product appears immediately
        this.resetForm();
        console.log('Product added!');
      },
      error: (err) => {
        console.error('Add failed:', err);
        alert('Failed to add product!');
      }
    });
  }
}

  editProduct(product: Product): void {
    console.log('Original product:', product);
    // Ensure ID is a number when editing
    // Convert to number to prevent string ID issues
    this.editingProduct = { 
      ...product, 
      id: Number(product.id) 
    };
    this.name = product.name;
    this.price = product.price;
    this.description = product.description;
  }

  deleteProduct(id: number): void {
    // Convert ID to number to prevent type mismatch errors
    // Ensure we're using numeric ID for deletion
    const numericId = Number(id);
    this.productService.deleteProduct(numericId).subscribe({
      next: () => {
        this.loadProducts(); // refresh list
        if (this.editingProduct?.id === numericId) {
          this.resetForm();
        }
      },
      error: (err) => {
        console.error('Delete failed:', err);
        alert('Failed to delete product!');
      }
    });
  }

  resetForm(): void {
    this.name = '';
    this.price = 0;
    this.description = '';
    this.editingProduct = null;
  }
}