import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, NewProduct } from './cart.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:3000/products';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  addProduct(product: NewProduct): Observable<Product> {
    // Remove id for POST (let JSON Server handle it)
    console.log('Sending to JSON Server:', product);
    return this.http.post<Product>(this.apiUrl, product, this.httpOptions);
  }

  updateProduct(id: number, product: Product): Observable<Product> {
    // Remove id from product body 
    const { id: productId, ...productWithoutId } = product;
    // Ensure ID is number in URL
    const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
    return this.http.put<Product>(`${this.apiUrl}/${numericId}`, productWithoutId, this.httpOptions);
  }

  deleteProduct(id: number): Observable<void> {
    const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
    return this.http.delete<void>(`${this.apiUrl}/${numericId}`);
  }
}