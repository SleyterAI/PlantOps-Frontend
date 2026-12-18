
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { DetailDispatchRequest, DetailDispatchResponse, DispatchRequest, RepositionRequest, TimeLineResponse } from '../models/dispatch.interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DetailDispatchService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/detail-dispatch`;

  findAll(): Observable<DetailDispatchResponse[]> {
    return this.http.get<DetailDispatchResponse[]>(this.API_URL);
  }

  getTimeLine(request: DispatchRequest): Observable<TimeLineResponse> {
  return this.http.post<TimeLineResponse>(`${this.API_URL}/traceability`, request);
}
}
