import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoginDto, RegisterDto, AuthResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http   = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = `${environment.apiUrl}/auth`;

  login(dto: LoginDto) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, dto).pipe(
      tap({
        next: res => {
          localStorage.setItem('token', res.accessToken);
          localStorage.setItem('userName', res.userName);
        }
      })
    );
  }

  register(dto: RegisterDto) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, dto).pipe(
      tap(res => {
        localStorage.setItem('token', res.accessToken);
        localStorage.setItem('userName', res.userName);
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUserName(): string {
    return localStorage.getItem('userName') ?? 'Admin';
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
