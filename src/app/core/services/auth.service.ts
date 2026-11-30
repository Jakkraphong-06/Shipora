
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

// ==========================================
// API RESPONSE TYPES
// ==========================================

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthMeResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser & {
      createdAt: string;
      updatedAt: string;
    };
  };
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

// ==========================================
// AUTH SERVICE
// ==========================================

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  private readonly API_URL = 'http://localhost:3000/api/auth';

  private readonly TOKEN_KEY = 'shipora_token';

  // ==========================================
  // LOGIN
  // ==========================================

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.API_URL}/login`, credentials)
      .pipe(
        tap((response) => {
          if (response.success && response.data?.token) {
            localStorage.setItem(
              this.TOKEN_KEY,
              response.data.token,
            );
          }
        }),
      );
  }

  // ==========================================
  // GET CURRENT USER
  // ==========================================

  getMe(): Observable<AuthMeResponse> {
    return this.http.get<AuthMeResponse>(
      `${this.API_URL}/me`,
    );
  }

  // ==========================================
  // GET TOKEN
  // ==========================================

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // ==========================================
  // CHECK LOGIN
  // ==========================================

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }
}
