
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { DetailDispatchRequest, RepositionRequest } from '../models/dispatch.interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProcessDeliveryService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/delivery`;

  createDispatch(request: DetailDispatchRequest): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/dispatch`, request);
  }

  createResposition(request: RepositionRequest): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/reposition`, request);
  }
}
