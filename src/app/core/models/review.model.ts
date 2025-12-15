// models/review.model.ts
export interface ReviewResponse {
  id: number;
  userEmail: string;
  rating: number;
  comment: string;
  createdAt: string; // ISO string from backend
  verifiedPurchase: boolean;
}

export interface ReviewRequest {
  rating: number;
  comment?: string;
}

export interface Paged<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number; // current page
}
