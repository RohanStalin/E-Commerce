import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({ providedIn: 'root' })
export class CheckoutService {

  private api = 'http://localhost:8080/api/checkout';

  constructor(private http: HttpClient) {}

  placeOrderCOD(addressId: number) {
    return this.http.post(`${this.api}/place`, {
      addressId,
      paymentMethod: "COD"
    });
  }
}
