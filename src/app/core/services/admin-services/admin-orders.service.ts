import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AdminOrdersService {

  private api = 'http://localhost:8080/api/admin/orders';

  constructor(private http: HttpClient) {}

  getAllOrders(page = 0, size = 10, status?: string, paymentStatus?: string, returnStatus?: string) {

    let params: any = {
    page,
    size
  };

  if (status) params.status = status;
  if (paymentStatus) params.paymentStatus = paymentStatus;
  if (returnStatus) params.returnStatus = returnStatus;

    return this.http.get<any>(this.api, { params });
  }

  getOrderById(id: number) {
    return this.http.get<any>(`${this.api}/${id}`);
  }

  confirmOrder(id: number) {
    return this.http.put(`${this.api}/${id}/confirm`, {});
  }

  shipOrder(id: number) {
    return this.http.put(`${this.api}/${id}/ship`, {});
  }

  deliverOrder(id: number) {
    return this.http.put(`${this.api}/${id}/deliver`, {});
  }

  cancelOrder(id: number) {
    return this.http.put(`${this.api}/${id}/cancel`, {});
  }

  approveReturn(id: number) {
    return this.http.put(`${this.api}/${id}/return/approve`, {});
  }

  rejectReturn(id: number) {
    return this.http.put(`${this.api}/${id}/return/reject`, {});
  }

  downloadInvoice(id: number) {
  return this.http.get(
    `${this.api}/${id}/invoice`,
    { responseType: 'blob' }   // ✅ THIS IS CRITICAL
  );
}

}
