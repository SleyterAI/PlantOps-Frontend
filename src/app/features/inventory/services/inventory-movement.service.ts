import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { InventoryMovementResponse } from '../models/inventory-movement.interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class InventoryMovementService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/inventory-movements`;

  findAll(): Observable<InventoryMovementResponse[]> {
    return this.http.get<InventoryMovementResponse[]>(this.apiUrl);
  }
}
