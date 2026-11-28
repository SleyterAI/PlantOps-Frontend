
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProductionOrderRequest,ProductionOrderResponse } from '../models/production-order.interface';

@Injectable({
  providedIn: 'root'
})
export class ProductionOrderService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =`${environment.apiUrl}/production-orders`;

  // Crear orden de producción
  create(request: ProductionOrderRequest): Observable<ProductionOrderResponse> {
    return this.http.post<ProductionOrderResponse>(this.apiUrl,request);
  }

  // Listar todas las órdenes
  getAll(): Observable<ProductionOrderResponse[]> {
    return this.http.get<ProductionOrderResponse[]>(this.apiUrl);
  }

  // Obtener orden por ID
  getById(id: number): Observable<ProductionOrderResponse> {
    return this.http.get<ProductionOrderResponse>(`${this.apiUrl}/${id}`);
  }

  // Actualizar orden
  update(id: number,request: ProductionOrderRequest): Observable<ProductionOrderResponse> {
    return this.http.put<ProductionOrderResponse>(`${this.apiUrl}/${id}`,request);
  }

  // Eliminar orden
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
