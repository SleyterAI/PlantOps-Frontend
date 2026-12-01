import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProductRequest, ProductResponse, StatusRequest } from '../models/product.interface';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/products`;

  private cache = new Map<string, ProductResponse[]>();

  /** POST /api/products */
  create(request: ProductRequest): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(this.apiUrl, request).pipe(
      tap(() => this.cache.clear())   // invalidar caché al escribir
    );
  }

  /** GET /api/products */
  findAll(): Observable<ProductResponse[]> {
    if (this.cache.has('products')) {
      console.log('Desde caché del frontend');
      return of(this.cache.get('products')!);
    }
    return this.http.get<ProductResponse[]>(this.apiUrl).pipe(
      tap(datos => this.cache.set('products', datos))
    );
  }

  /** GET /api/products/{id} */
  findById(id: number): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.apiUrl}/${id}`);
  }

  /** PUT /api/products/{id} */
  update(id: number, request: ProductRequest): Observable<ProductResponse> {
    return this.http.put<ProductResponse>(`${this.apiUrl}/${id}`, request).pipe(
      tap(() => this.cache.clear())
    );
  }

  /** DELETE /api/products/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.cache.clear())
    );
  }

  updateStatus(request: StatusRequest): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/status`, request);
  }

}
