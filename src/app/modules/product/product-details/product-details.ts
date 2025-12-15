import { ChangeDetectorRef, Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../../core/services/public/product.service';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/public/cart.service';
import { ReviewsListComponent } from '../../reviews/reviews-list/reviews-list';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, ReviewsListComponent],
  templateUrl: './product-details.html',
  styleUrls: ['./product-details.css'],
})
export class ProductDetails implements OnInit {
  product = signal<any | null>(null);
  productId = signal<number | null>(null);

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private auth: AuthService,
    private cd: ChangeDetectorRef,
    private cartService: CartService,
    private router: Router
  ) {}
  cartCount = 0;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      console.error('Invalid product id');
      return;
    }
    this.productId.set(id);

    this.productService.getProductById(id).subscribe((res) => {
      this.product.set(res);

      const action = this.route.snapshot.queryParamMap.get('action');
      if (action === 'add-to-cart' && this.auth.isLoggedIn()) {
        this.addToCart();
      }
    });
  }

  addToCart() {
    // 1️⃣ If not logged in → redirect
    if (!this.auth.isLoggedIn()) {
      const currentUrl = this.router.url; // e.g., /products/3
      this.auth.saveRedirectUrl(currentUrl + '?action=add-to-cart');

      this.router.navigate(['/login']);
      return; // stop here
    }

    // 2️⃣ Logged in → Add to cart normally
     this.cartService.addToCart(this.product()!.id).subscribe({
      next: (cart) => {
        // CartService already updates the badge automatically
        console.log("Added to cart:", cart);
        this.cd.detectChanges();
      },
      error: err => console.error("Add to cart failed:", err)
    });
    
  }
}
