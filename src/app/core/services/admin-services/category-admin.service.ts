import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface CategoryFlat {
  id: number;
  name: string;
  slug: string;
}

export interface CategoryResponse {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  active: boolean;
  subcategories: CategoryResponse[];
}

export interface CategoryCreateRequest {
  name: string;
  parentId?: number | null;
  active?: boolean;
}

export interface CategoryUpdateRequest {
  name?: string;
  parentId?: number | null;
  active?: boolean;
}

@Injectable({ providedIn: 'root' })
export class CategoryAdminService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8080/api/categories';

  getCategoryTree() {
    return this.http.get<CategoryResponse[]>(`${this.baseUrl}/admin/tree`);
  }

  getFlatCategories() {
    return this.http.get<CategoryFlat[]>(`${this.baseUrl}/flat`);
  }

  createCategory(req: CategoryCreateRequest) {
    return this.http.post<CategoryResponse>(this.baseUrl, req);
  }

  updateCategory(id: number, req: CategoryUpdateRequest) {
    return this.http.put<CategoryResponse>(`${this.baseUrl}/${id}`, req);
  }

  deleteCategory(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`, { responseType: 'text' });
  }
}
