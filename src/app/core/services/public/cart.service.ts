import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private api = 'http://localhost:8080/api/cart';
          cartItems :any


  constructor(private http: HttpClient) {  
  }

  private cartCountSubject = new BehaviorSubject<number>(Number(localStorage.getItem('cartCount')) || 0);
  cartCount$ = this.cartCountSubject.asObservable();

  loadCart() {
    return this.http.get(this.api).pipe(
      tap((cart: any) => {
        this.cartItems = cart.items.reduce((acc: number, item: any) => acc + item.quantity, 0);
        this.cartCountSubject.next(this.cartItems);
      })
    );
  }

  addToCart(productId: number, quantity: number = 1) {
    return this.http
      .post(`${this.api}/add`, null, {
        params: { productId, quantity },
      })
      .pipe(
        tap((cart: any) => {
          this.cartItems = cart.items.reduce((acc: number, item: any) => acc + item.quantity, 0);
        this.cartCountSubject.next(this.cartItems);
        })
      );
  }

  updateQuantity(itemId: number, quantity: number) {
    return this.http
      .put(`${this.api}/items/${itemId}`, null, {
        params: { quantity },
      })
      .pipe(
        tap((cart: any) => {
          this.cartItems = cart.items.reduce((acc: number, item: any) => acc + item.quantity, 0);
        this.cartCountSubject.next(this.cartItems);
        })
      );
  }

  removeItem(itemId: number) {
    return this.http.delete(`${this.api}/items/${itemId}`).pipe(
      tap((cart: any) => {
        this.cartItems = cart.items.reduce((acc: number, item: any) => acc + item.quantity, 0);
        this.cartCountSubject.next(this.cartItems);
      })
    );
  }
}
