import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/public/product.service';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../../core/services/public/wishlist.service';
import { WishlistHeartComponent } from "../../wishlist/wishlist-heart.component";

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, WishlistHeartComponent],
  templateUrl: './products.html',
  styleUrls: ['./products.css']
})
export class ProductsComponent implements OnInit {

  products: any[] = [];

  // Filters
  q: string = '';
  min: number | undefined = undefined;   // <-- FIXED
  max: number | undefined = undefined;   // <-- FIXED


  // Pagination metadata
  page: any = null;

  loading = false;

  constructor(private productService: ProductService, private cd: ChangeDetectorRef, private wishlistService: WishlistService) {
  }

  ngOnInit() {
    console.log("PRODUCTS INIT RUNNING");
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;

    // --- FIX: SANITIZE FILTER VALUES ---
    const sanitizedMin = this.min ?? 0;                   // no NULLS
    const sanitizedMax = this.max ?? 9999999;             // no NULLS
    const sanitizedQ = this.q ?? '';
    const pageNumber = this.page?.number ?? 0;


    this.productService
      .getProducts(
        sanitizedQ,
        sanitizedMin,
        sanitizedMax,
        pageNumber,
        12
      )
      .subscribe({
        next: (res: any) => {
          console.log("Products loaded:", res);
          this.products = res.content;
          this.wishlistService.getWishlist(0, 500).subscribe(wres => {
            const wishlistIds = new Set(wres.content.map(w => w.productId));

            this.products = this.products.map(prod => ({
              ...prod,
              inWishlist: wishlistIds.has(prod.id)
            }));

            this.cd.markForCheck();
          });

          this.page = res;
          this.loading = false;
          this.cd.markForCheck();  // <-- force update
        },
        error: (err) => {
          console.error("ERROR LOADING PRODUCTS:", err);
          this.loading = false;
        }
      });
  }

  toggleWishlist(p: any, status: boolean) {
    const prev = p.inWishlist;
    p.inWishlist = status; // optimistic update

    if (status) {
      this.wishlistService.add(p.id).subscribe({
        error: () => (p.inWishlist = prev)
      });
    } else {
      this.wishlistService.remove(p.id).subscribe({
        error: () => (p.inWishlist = prev)
      });
    }
  }

  resetFilters() {
    this.q = '';
    this.min = undefined;
    this.max = undefined;

    if (this.page) {
      this.page.number = 0;
    }

    this.loadProducts();
  }




  nextPage() {
    if (this.page?.number < this.page?.totalPages - 1) {
      this.page.number++;
      this.loadProducts();
    }
  }

  prevPage() {
    if (this.page?.number > 0) {
      this.page.number--;
      this.loadProducts();
    }
  }
}
