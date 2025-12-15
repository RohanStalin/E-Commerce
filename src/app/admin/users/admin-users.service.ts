import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AdminUsersService {

  // ✅ SINGLE SOURCE OF TRUTH
  private baseUrl = 'http://localhost:8080/api/admin/users';

  constructor(private http: HttpClient) {}

  // ============================================================
  // ✅ OLD COMBINED USERS API (ONLY KEEP IF STILL USED)
  // ============================================================
  getUsers(
    search: string,
    role: string,
    status: string,
    page: number,
    size: number
  ): Observable<any> {

    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (search) params = params.set('search', search);
    if (role) params = params.set('role', role);
    if (status) params = params.set('status', status);

    return this.http.get<any>(this.baseUrl, { params });
  }

  // ============================================================
  // ✅ ACTIVE USERS
  // ============================================================
  getActiveUsers(search: string, page: number, size: number): Observable<any> {

    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (search) params = params.set('search', search);

    return this.http.get<any>(`${this.baseUrl}/active`, { params });
  }

  // ============================================================
  // ✅ DELETED USERS (TRASH)
  // ============================================================
  getDeletedUsers(search: string, page: number, size: number): Observable<any> {

    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (search) params = params.set('search', search);

    return this.http.get<any>(`${this.baseUrl}/deleted`, { params });
  }

  // ============================================================
  // ✅ STATUS UPDATE
  // ============================================================
  updateStatus(id: number, status: string) {
    return this.http.patch(`${this.baseUrl}/${id}/status`, { status });
  }

  // ============================================================
  // ✅ SOFT DELETE
  // ============================================================
  softDelete(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  // ============================================================
  // ✅ RESTORE FROM TRASH
  // ============================================================
  restoreUser(id: number) {
    return this.http.patch(`${this.baseUrl}/${id}/restore`, {});
  }

  // ============================================================
  // ✅ PERMANENT DELETE
  // ============================================================
  hardDelete(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}/hard`);
  }

}
