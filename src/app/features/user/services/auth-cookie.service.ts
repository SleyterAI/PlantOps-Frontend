import { Injectable, signal, computed, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from "../models/login.interface";
import { Observable, tap } from "rxjs";
import { HttpClient } from '@angular/common/http';
import { JwtPayload } from '../models/jwt.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthCookieService {
  private platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth`;

  private tokenSignal = signal<string | null>(this.getCookie('access_token'));

  public isAuthenticated = computed(() => !!this.tokenSignal());

  public userId = computed(() => {
    const token = this.tokenSignal();
    if (!token) return null;
    const decoded = jwtDecode<JwtPayload>(token);
    return decoded.userId;
  });

  getUserId(): number | null {
    return this.userId();
  }

  public userRole = computed(() => {
    const token = this.tokenSignal();
    if (!token) return null;
    const decoded = jwtDecode<JwtPayload>(token);
    return decoded.role;
  });

  getRole(): string | null {
    return this.userRole();
  }

  public isAdmin = computed(() => this.userRole() === 'ROLE_ADMIN');
  public isOperario = computed(() => this.userRole() === 'ROLE_OPERARIO');
  public isCalidad = computed(() => this.userRole() === 'ROLE_CALIDAD');

  public userEmail = computed(() => {
    const token = this.tokenSignal();
    if (!token) return null;
    const decoded = jwtDecode<JwtPayload>(token);
    return decoded.sub; //email = sub
  });

  getEmail(): string | null {
    return this.userEmail();
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, request)
      .pipe(
        tap(response => {
          this.setToken(response.token);
        }));
  }

  /* Guardar token en la cookie */
  setToken(token: string) {
    if (isPlatformBrowser(this.platformId)) {
      //expira en 1 día (86400 segundos)
      document.cookie = `access_token=${token}; path=/; max-age=86400; SameSite=Lax`;
      this.tokenSignal.set(token);
    }
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      document.cookie = 'access_token=; path=/; max-age=0;';
      this.tokenSignal.set(null);
    }
  }

  private getCookie(name: string): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const nameEQ = name + '=';
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }
}
