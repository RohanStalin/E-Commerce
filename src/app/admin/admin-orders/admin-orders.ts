import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AdminOrdersService } from '../../core/services/admin-services/admin-orders.service';
import { FormGroup, FormBuilder,ReactiveFormsModule } from '@angular/forms';
import { OrderDTO } from '../../core/models/order.model';
import { SnackbarService } from '../../shared/snackbar/snackbar.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-orders.html',
  styleUrls: ['./admin-orders.css'],
})
export class AdminOrdersComponent implements OnInit {
  orders: OrderDTO[] = [];
  loading = true;

  filterForm!: FormGroup;
  shippingForms: { [orderId: number]: FormGroup } = {};


  page = 0;
  size = 10;
  totalPages = 0;

  constructor(
    private adminOrders: AdminOrdersService,
    private router: Router,
    private cd: ChangeDetectorRef,
    private fb: FormBuilder,
    private snackbar: SnackbarService
  ) {}

  ngOnInit(): void {
    this.filterForm = this.fb.group({
      status: [''],
      paymentStatus: [''],
      returnStatus: [''],
    });

    this.load();
  }

  load() {
    this.loading = true;

     const { status, paymentStatus, returnStatus } = this.filterForm.value;

    this.adminOrders
      .getAllOrders(
        this.page,
        this.size,
        status || undefined,
      paymentStatus || undefined,
      returnStatus || undefined
      )
      .subscribe({
        next: (res: { content: OrderDTO[]; totalPages: number }) => {
          this.orders = res.content;
          this.totalPages = res.totalPages;
          this.loading = false;
          this.cd.markForCheck();
        },
        error: () => {
          this.snackbar.show('Failed to load orders', 'error');
          this.loading = false;
        },
      });
  }

  view(id: number) {
    this.router.navigate(['/admin/orders', id]);
  }

  confirm(id: number) {
    this.adminOrders.confirmOrder(id).subscribe(() => this.load());
  }

  ship(id: number) {
    this.adminOrders.shipOrder(id).subscribe(() => this.load());
  }

  deliver(id: number) {
    this.adminOrders.deliverOrder(id).subscribe(() => this.load());
  }

  cancel(id: number) {
    if (!confirm('Cancel this order?')) return;
    this.adminOrders.cancelOrder(id).subscribe(() => this.load());
  }

  approveReturn(id: number) {
    this.adminOrders.approveReturn(id).subscribe(() => this.load());
  }

  rejectReturn(id: number) {
    this.adminOrders.rejectReturn(id).subscribe(() => this.load());
  }

  applyFilters() {
    this.page = 0;
    this.load();
  }

  clearFilters() {
    this.filterForm.reset({
      status: '',
      paymentStatus: '',
    });
    this.page = 0;
    this.load();
  }

  nextPage() {
    if (this.page + 1 < this.totalPages) {
      this.page++;
      this.load();
    }
  }

  prevPage() {
    if (this.page > 0) {
      this.page--;
      this.load();
    }
  }
}
