import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RazorpayCreateOrderResponse {
  key: string;
  razorpayOrderId: string;
  amount: number; // rupees (your backend sends rupees)
  currency: string;
  addressId: number;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private api = 'http://localhost:8080/api/payments/razorpay';

  constructor(private http: HttpClient) {}

  createOrder(addressId: number): Observable<RazorpayCreateOrderResponse> {
    return this.http.post<RazorpayCreateOrderResponse>(
      `${this.api}/create`,
      { addressId }
    );
  }

  verifyPayment(payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    addressId: number;
  }) {
    return this.http.post(`${this.api}/verify`, payload);
  }
}
