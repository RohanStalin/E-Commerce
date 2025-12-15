import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { OrderDTO } from '../../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private api = 'http://localhost:8080/api/orders';

  constructor(private http: HttpClient) {}

  getMyOrders() {
  return this.http.get<OrderDTO[]>(`${this.api}/my`);
}

  getOrderById(id: number) {
    return this.http.get<OrderDTO>(`${this.api}/${id}`);
  }

  cancelOrder(id: number) {
    return this.http.put(`${this.api}/${id}/cancel`, {});
  }

  downloadInvoice(id: number) {
  return this.http.get(
    `${this.api}/${id}/invoice`,
    { responseType: 'blob' }   // ✅ THIS IS CRITICAL
  );
}

requestReturn(orderId: number, reason: string) {
  return this.http.post(
    `${this.api}/${orderId}/return`,
    { reason }, { responseType: 'text' }  // ✅ send as JSON body, not query param
  );
}



}
