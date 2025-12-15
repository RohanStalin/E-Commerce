// services/reviews.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReviewResponse, ReviewRequest, Paged } from '../../models/review.model';

@Injectable({ providedIn: 'root' })
export class ReviewsService {
  private base = 'http://localhost:8080/api/products'; // adjust base if proxy used

  constructor(private http: HttpClient) {}

  // GET paged reviews with optional rating filter and sort
  getReviewsPaged(
    productId: number,
    rating?: number,
    page = 0,
    size = 10,
    sort: 'newest' | 'oldest' | 'high' | 'low' = 'newest'
  ): Observable<Paged<ReviewResponse>> {
    let params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size))
      .set('sort', sort);

    if (rating != null) params = params.set('rating', String(rating));

    return this.http.get<Paged<ReviewResponse>>(`${this.base}/${productId}/reviews`, { params });
  }

  addReview(productId: number, payload: ReviewRequest) {
    return this.http.post<ReviewResponse>(`${this.base}/${productId}/reviews`, payload);
  }

  updateReview(productId: number, reviewId: number, payload: ReviewRequest) {
    return this.http.put<ReviewResponse>(`${this.base}/${productId}/reviews/${reviewId}`, payload);
  }

  deleteReview(productId: number, reviewId: number) {
    return this.http.delete(`${this.base}/${productId}/reviews/${reviewId}`);
  }
}
