import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { QualityInspectionRequest, QualityInspectionResponse, QualityInspectionSummaryResponse } from '../models/quality-inspection.interface';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root',
})
export class QualityInspectionService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/quality-inspections`;

  // CREAR INSPECCIÓN
  create(request: QualityInspectionRequest): Observable<QualityInspectionResponse> {
    const formData = new FormData();

    formData.append('batchId', request.batchId.toString());
    formData.append('userId', request.userId.toString());
    formData.append('result', request.result);
    formData.append('withheldQuantity', request.withheldQuantity.toString());
    formData.append('file', request.file);

    if (request.observations) {
      formData.append('observations', request.observations);
    }

    return this.http.post<QualityInspectionResponse>(this.apiUrl, formData);
  }

  // BUSCAR TODAS LAS INSPECCIONES
  findAll(): Observable<QualityInspectionResponse[]> {
    return this.http.get<QualityInspectionResponse[]>(this.apiUrl);
  }

  // BUSCAR TODAS LAS INSPECCIONES SIN DISPATCH
  findAllWithoutDispatch(): Observable<QualityInspectionSummaryResponse[]> {
    return this.http.get<QualityInspectionResponse[]>(`${this.apiUrl}/no-dispatch`);
  }

  // BUSCAR TODAS LAS INSPECCIONES CON DISPATCH
  findAllWithDispatch(): Observable<QualityInspectionSummaryResponse[]> {
    return this.http.get<QualityInspectionResponse[]>(`${this.apiUrl}/dispatch`);
  }

  // BUSCAR TODAS LAS INSPECCIONES CON cantidad disponible
  findAllWithAvailableInventory(): Observable<QualityInspectionSummaryResponse[]> {
    return this.http.get<QualityInspectionResponse[]>(`${this.apiUrl}/available-inventory`);
  }

  // BUSCAR INSPECCIÓN POR ID
  findById(id: number): Observable<QualityInspectionResponse> {
    return this.http.get<QualityInspectionResponse>(`${this.apiUrl}/${id}`);
  }

  // BUSCAR INSPECCIONES POR LOTE
  /*findByBatchId(batchId: number): Observable<QualityInspectionResponse[]> {
    return this.http.get<QualityInspectionResponse[]>(`${this.apiUrl}/batch/${batchId}`);
  }*/

  // BUSCAR INSPECCIONES POR INSPECTOR
  findByInspectorId(userId: number): Observable<QualityInspectionResponse[]> {
    return this.http.get<QualityInspectionResponse[]>(`${this.apiUrl}/inspector/${userId}`);
  }

  // OBTENER IMAGEN POR ID
  findImageById(imageId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/images/${imageId}`, { responseType: 'blob' });
  }

  // ELIMINAR INSPECCIÓN
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
