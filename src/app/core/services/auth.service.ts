import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UserTokenPayload {
  sub: string;
  roles: string[];
  exp: number;

  userId?: number;
  fullName?: string;
  avatar?: string;
  email?: string;
}


@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = 'http://localhost:8080/auth';

  user = signal<UserTokenPayload | null>(null);

  constructor(private http: HttpClient) {

    const token = this.getToken();
    if (token) this.user.set(this.decodeToken(token));
  }

  login(data: { username: string; password: string }) {
    return this.http.post(`${this.baseUrl}/login`, data);
  }

  register(data: { username: string; password: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, data, {
    });
  }
  // SAVE TOKEN
  saveToken(token: string) {
    localStorage.setItem('token', token);
    const decoded = this.getUserFromToken();
    this.user.set(decoded);
  }


  // GET TOKEN
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // LOGOUT
  logout() {
    localStorage.removeItem('token');
    this.user.set(null);

  }

  // CHECK LOGIN STATUS
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  saveRedirectUrl(url: string) {
    localStorage.setItem('redirectUrl', url);
  }

  getRedirectUrl(): string | null {
    return localStorage.getItem('redirectUrl');
  }

  clearRedirectUrl() {
    localStorage.removeItem('redirectUrl');
  }

  public hasRole(role: string): boolean {
    const user = this.getUserFromToken();
    // Check if user exists and if the roles array contains the specified role
    return !!(user && user.roles && user.roles.includes(role));
  }

  public getUserFromToken(): UserTokenPayload | null {
    const token = localStorage.getItem("token");
    if (!token) return null;

    try {
      const payloadPart = token.split('.')[1];
      if (!payloadPart) return null;

      const decodedPayload = atob(payloadPart);
      return JSON.parse(decodedPayload) as UserTokenPayload;
    } catch (e) {
      console.error('Failed to decode JWT:', e);
      return null;
    }
  }


  public isAdmin(): boolean {
    return this.hasRole('ROLE_ADMIN');
  }

  private decodeToken(token: string): UserTokenPayload | null {
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  }

  redirectAfterLogin() {
  if (this.hasRole('ROLE_ADMIN')) {
    return '/admin';
  }
  return '/products';
}

    
}
