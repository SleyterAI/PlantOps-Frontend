import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ReplacementClaimRequest, ReplacementClaimResponse, ReplacementClaimUpdateRequest } from '../models/replacement-claim.interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReplacementClaimService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/replacement-claims`;

  create(request: ReplacementClaimRequest): Observable<ReplacementClaimResponse> {
    return this.http.post<ReplacementClaimResponse>(this.apiUrl, request);
  }

  findAll(): Observable<ReplacementClaimResponse[]> {
    return this.http.get<ReplacementClaimResponse[]>(this.apiUrl );
  }

  update(id: number, request: ReplacementClaimUpdateRequest): Observable<ReplacementClaimResponse> {
    return this.http.put<ReplacementClaimResponse>(`${this.apiUrl}/${id}`, request );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
