import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private api = 'http://localhost:8080/api/products';

  constructor(private http: HttpClient) {}

  getProducts(
    q: string,
    min: any,
    max: any,
    page: number,
    size: number
  ): Observable<any> {
    let params = new HttpParams().set('page', page).set('size', size);

    if (q) params = params.set('q', q);
    if (min != null) params = params.set('min', min);
    if (max != null) params = params.set('max', max);

    return this.http.get(this.api, { params });
  }

  getProductById(id: number): Observable<any> {
    return this.http.get(`${this.api}/${id}`);
  }
}
