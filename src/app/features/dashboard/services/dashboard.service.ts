import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  DashboardResponse, KpiResponse, SiteStockResponse, BatchTrafficLightResponse,
  AlertResponse, AuditLogResponse, PageResponse
} from '../models/dashboard.interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/dashboard`;

  getDashboard(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(this.apiUrl);
  }

  getKpis(): Observable<KpiResponse> {
    return this.http.get<KpiResponse>(`${this.apiUrl}/kpis`);
  }

  /**
   * Obtener stock disponible agrupado por sede.
   */
  getStockBySite(): Observable<SiteStockResponse[]> {
    return this.http.get<SiteStockResponse[]>(`${this.apiUrl}/stock-by-site`);
  }

  // =====================================================
  // SEMÁFORO DE LOTES
  // =====================================================

  /**
   * Obtener lotes según su estado FEFO.
   */
  getTrafficLight(): Observable<BatchTrafficLightResponse[]> {
    return this.http.get<BatchTrafficLightResponse[]>(`${this.apiUrl}/batches/traffic-light`);
  }

  // =====================================================
  // ALERTAS
  // =====================================================

  /**
   * Obtener alertas activas.
   */
  getAlerts(): Observable<AlertResponse[]> {
    return this.http.get<AlertResponse[]>(`${this.apiUrl}/alerts`);
  }

  // =====================================================
  // AUDITORÍA
  // =====================================================

  /**
   * Consultar auditoría con filtros de fecha y paginación.
   */
  getAudit(from: string,to: string, page = 0,
    size = 20,sort = 'createdAt,desc'): Observable<PageResponse<AuditLogResponse>> {

    const params = new HttpParams()
      .set('from', from)
      .set('to', to)
      .set('page', page)
      .set('size', size)
      .set('sort', sort);

    return this.http.get<PageResponse<AuditLogResponse>>(`${this.apiUrl}/audit`,{ params } );
  }

  // =====================================================
  // EXPORTAR PDF
  // =====================================================

  /**
   * Descargar reporte del dashboard en PDF.
   */
  exportPdf(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/export/pdf`, { responseType: 'blob' });
  }

  // =====================================================
  // EXPORTAR EXCEL
  // =====================================================

  /**
   * Descargar reporte del dashboard en Excel.
   */
  exportExcel(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/export/excel`, { responseType: 'blob' });
  }
}
