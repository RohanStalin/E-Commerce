import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WishlistService, WishlistItem, PagedWishlist } from '../../core/services/public/wishlist.service';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wishlist.html',
  styleUrls: ['./wishlist.css']
})
export class WishlistComponent implements OnInit {

  wishlist: WishlistItem[] = [];
  page = 0;
  size = 8;

  totalPages = 0;
  totalElements = 0;

  loading = false;

  constructor(private wishlistService: WishlistService, private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadPage(0);
  }

  loadPage(page: number): void {
    this.loading = true;
    this.wishlistService.getWishlist(page, this.size).subscribe({
      next: (res: PagedWishlist) => {
        this.wishlist = res.content;
        this.page = res.page;
        this.size = res.size;
        this.totalPages = res.totalPages;
        this.totalElements = res.totalElements;
        this.loading = false;
        this.cd.detectChanges();
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  remove(item: WishlistItem): void {
    this.wishlistService.remove(item.productId).subscribe(() => {
      this.loadPage(this.page);
    });
  }

  next(): void {
    if (this.page + 1 < this.totalPages) {
      this.loadPage(this.page + 1);
    }
  }

  previous(): void {
    if (this.page > 0) {
      this.loadPage(this.page - 1);
    }
  }
}
