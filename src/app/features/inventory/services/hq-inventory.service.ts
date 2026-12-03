import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { HqInventoryResponse } from '../models/hq-inventory.interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HqInventoryService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/headquarter-inventory`;

  findAll(): Observable<HqInventoryResponse[]> {
    return this.http.get<HqInventoryResponse[]>(this.apiUrl);
  }
}
