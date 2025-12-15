import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = 'http://localhost:8080/api/users';

  constructor(private http: HttpClient) {}

  me() {
    return this.http.get<any>(`${this.api}/me`);
  }

  updateProfile(data: any) {
    return this.http.put<any>(`${this.api}/me`, data);
  }

  uploadAvatar(file: File) {
    const form = new FormData();
    form.append('file', file);

    return this.http.post<{ avatarUrl: string }>(
      `${this.api}/avatar`,
      form
    );
  }

  changePassword(oldPassword: string, newPassword: string) {
    return this.http.post(`${this.api}/change-password`, {
      oldPassword,
      newPassword
    });
  }
}
