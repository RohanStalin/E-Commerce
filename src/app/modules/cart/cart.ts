import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../core/services/public/cart.service';
import { debounceTime, distinctUntilChanged, groupBy, mergeMap, Subject, switchMap } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart.html',
  styleUrls: ['./cart.css']
})
export class CartComponent implements OnInit {

  cart: any = {
    items: [],
    totalItems: 0,
    totalPrice: 0
  };

   private quantityUpdate$ = new Subject<{ itemId: number; qty: number }>();

  constructor(
    private cartService: CartService,
    private cd: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadCart();

this.quantityUpdate$
  .pipe(
    groupBy(update => update.itemId),

    mergeMap(item$ =>
      item$.pipe(
        debounceTime(300),

        distinctUntilChanged((prev, curr) => prev.qty === curr.qty),

        switchMap(update =>
          this.cartService.updateQuantity(update.itemId, update.qty)
        )
      )
    )
  )
  .subscribe({
    next: cart => {
      this.cart = cart;
      this.cd.detectChanges();
    },
    error: err => console.error(err)
  });

  }

  loadCart() {
    this.cartService.loadCart().subscribe({
      next:(res:any) =>{ this.cart = res,
        console.log("Cart loaded:", res);
        this.cd.detectChanges();
      },
      error: (err) => console.error("Cart error:", err)
    });
  }

 updateQty(itemId: number, qty: number) {
  if (qty < 1) return;

  // fire event into the debounce stream
  this.quantityUpdate$.next({ itemId, qty });

  // optimistic UI update
  const item = this.cart.items.find((x: any) => x.itemId === itemId);

  if (item) {
    item.quantity = qty;
    item.total = item.price * qty;

    this.cart.totalPrice = this.cart.items
      .reduce((sum: number, i: any) => sum + i.total, 0);

    this.cd.detectChanges(); // manual refresh not always needed, but safe
  }
}


  remove(itemId: number) {
    this.cartService.removeItem(itemId).subscribe((res: any) => {
      this.cart = res;
      this.cd.detectChanges();
    });
  }

  goToCheckout() {
  this.router.navigate(['/checkout']);
}

}
