import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { UserRequest,UserResponse,Role,RoleRequest,RolNMessageResponse,MessageResponse, } from '../models/user.interface';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/user`;

  // REGISTRAR USUARIO
  createUser(request: UserRequest): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.apiUrl}/register`,request);
  }

  // OBTENER TODOS LOS USUARIOS
  getAllUser(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(this.apiUrl);
  }

  // ACTUALIZAR ROL
  updateRole(id: number, role: Role): Observable<RolNMessageResponse> {
    const request: RoleRequest = { role };
    return this.http.patch<RolNMessageResponse>(`${this.apiUrl}/${id}/role`,request );
  }

  // ELIMINAR USUARIO
  deleteUser(id: number): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.apiUrl}/${id}`);
  }
}
