import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface WishlistItem {
  productId: number;
  productName: string;
  price: number;
  imageUrl: string | null;
}

export interface PagedWishlist {
  content: WishlistItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class WishlistService {

  private baseUrl = 'http://localhost:8080/api/wishlist';

  constructor(private http: HttpClient) {}

  getWishlist(page: number = 0, size: number = 10): Observable<PagedWishlist> {
    return this.http.get<PagedWishlist>(
      `${this.baseUrl}?page=${page}&size=${size}`
    );
  }

  add(productId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/${productId}`, {});
  }

  remove(productId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${productId}`);
  }

  isInWishlist(productId: number): Promise<boolean> {
  return this.getWishlist(0, 1000)   // ideally backend endpoint for single-check
    .toPromise()
    .then(res => res && res.content ? res.content.some(item => item.productId === productId) : false)
    .catch(() => false);
}

}
