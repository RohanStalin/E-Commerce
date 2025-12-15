import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({ providedIn: 'root' })
export class AddressService {

  private api = 'http://localhost:8080/api/users/addresses';

  constructor(private http: HttpClient) {}

  list() {
    return this.http.get<any[]>(this.api);
  }

  add(address: any) {
    return this.http.post(this.api, address);
  }

  delete(id: number) {
    return this.http.delete(`${this.api}/${id}`);
  }
}
