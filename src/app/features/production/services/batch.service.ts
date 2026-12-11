import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProductResponse } from '../models/product.interface';
import { BatchResponse } from '../models/batch.interface';


@Injectable({
  providedIn: 'root'
})
export class BatchService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/batches`;

  findAll(): Observable<BatchResponse[]> {
    return this.http.get<BatchResponse[]>(this.apiUrl);
  }

  findAllWithoutQualityInspection(): Observable<BatchResponse[]> {
    return this.http.get<BatchResponse[]>(`${this.apiUrl}/no-quality`);
  }
}
