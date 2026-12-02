
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { DetailDispatchRequest, DetailDispatchResponse } from '../models/dispatch.interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DetailDispatchService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/detail-dispatch`;

  create(request: DetailDispatchRequest): Observable<void> {
    return this.http.post<void>(this.API_URL, request);
  }

  findAll(): Observable<DetailDispatchResponse[]> {
    return this.http.get<DetailDispatchResponse[]>(this.API_URL);
  }
}
