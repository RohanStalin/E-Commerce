import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AdminProductImage {
  id?: number;        // from DB
  publicId: string;   // Cloudinary public id
  url: string;        // ✅ actual image URL
  position?: number; // optional ordering
}


export interface AdminProduct {
  id?: number;
  name: string;
  description?: string;
  price: number;
  brand?: string;
  stock?: number;
  category?: { id: number } | null;
  images?: AdminProductImage[];
}

@Injectable({
  providedIn: 'root'
})
export class AdminProductService {

  private readonly base = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // ----- PRODUCTS -----

   getAdminProducts(page = 0, size = 9, q = '') {
    return this.http.get<any>(
      `http://localhost:8080/api/products?page=${page}&size=${size}&q=${q}`
    );
  }

  getProduct(id: number): Observable<AdminProduct> {
    return this.http.get<AdminProduct>(`${this.base}/products/${id}`);
  }

  listProducts(): Observable<AdminProduct[]> {
    return this.http.get<AdminProduct[]>(`${this.base}/products`);
  }

  createProduct(payload: any): Observable<AdminProduct> {
    return this.http.post<AdminProduct>(`${this.base}/admin/products`, payload);
  }

  updateProduct(id: number, payload: any): Observable<AdminProduct> {
    return this.http.put<AdminProduct>(`${this.base}/admin/products/${id}`, payload);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/products/${id}`);
  }

  // ----- IMAGES (MULTI) -----

  /**
   * Upload image to Cloudinary as TEMP product image.
   * Backend returns: { publicId, imageUrl }
   */
  uploadTempImage(file: File): Observable<AdminProductImage> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<AdminProductImage>(`${this.base}/admin/products/images/temp`, fd);
  }

  /**
   * Delete temp / product image by publicId
   */
  deleteImage(imageId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/products/images/${imageId}`);
  }

  /**
   * Reorder images for existing product.
   * orderedPublicIds must match current gallery order.
   */
  reorderImages(productId: number, orderedPublicIds: string[]): Observable<void> {
    return this.http.put<void>(
      `${this.base}/admin/products/${productId}/images/reorder`,
      orderedPublicIds
    );
  }
}
