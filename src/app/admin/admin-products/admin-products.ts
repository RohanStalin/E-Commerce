import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

// Update the import path and casing if needed, for example:
import { AdminProductService } from '../../core/services/admin-services/admin-product.service';  
import { SnackbarService } from '../../shared/snackbar/snackbar.service';

export interface AdminProduct {
  id: number;
  name: string;
  brand: string;
  price: number;
  images: string[];       // DTO now sends plain URLs
}

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-products.html',
  styleUrls: ['./admin-products.css']
})
export class AdminProductsComponent implements OnInit {

  products: AdminProduct[] = [];

  loading = false;

  // ✅ Pagination state
  page = 0;
  size = 15;
  totalPages = 0;

  // ✅ Search
  q = '';

  constructor(
    private svc: AdminProductService,
    private router: Router,
    private cd: ChangeDetectorRef,
    private snackbar: SnackbarService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  // ✅ SERVER-SIDE PAGINATED LOAD
  load(): void {
    this.loading = true;

    this.svc.getAdminProducts(this.page, this.size, this.q).subscribe({
      next: (res: any) => {
        this.products = res.content;
        this.totalPages = res.totalPages;
        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Failed loading products', err);
        this.loading = false;
        this.cd.detectChanges();
        this.snackbar.show(err.message || 'Failed to load products', 'error');
      }
    });
  }

  // ✅ Pagination Controls
  nextPage(): void {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.load();
    }
  }

  prevPage(): void {
    if (this.page > 0) {
      this.page--;
      this.load();
    }
  }

  // ✅ Search (SERVER-SIDE)
  search(): void {
    this.page = 0;
    this.load();
  }

  // ✅ Navigation
  create(): void {
    this.router.navigate(['/admin/products/new']);
  }

  edit(p: AdminProduct): void {
    this.router.navigate(['/admin/products', p.id, 'edit']);
  }

  // ✅ Delete (AND REFRESH PAGE SAFELY)
  remove(p: AdminProduct): void {
    if (!confirm(`Delete "${p.name}" ?`)) return;

    this.svc.deleteProduct(p.id).subscribe({
      next: () => {
        this.load(); // ✅ reload current page properly
      },
      error: (err) => {
        console.error('Delete failed', err);
        this.snackbar.show(err.message || 'Failed to delete product', 'error');
      }
    });
  }

  // ✅ Image Helpers
  primaryImage(p: AdminProduct): string {
    return p.images?.length ? p.images[0] : '/default-avatar.jpg';
  }

  imageCount(p: AdminProduct): number {
    return p.images?.length ?? 0;
  }
}
