import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminOrdersService } from '../../core/services/admin-services/admin-orders.service';
import { SnackbarService } from '../../shared/snackbar/snackbar.service';

@Component({
  selector: 'app-admin-order-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-order-details.html',
  styleUrls: ['./admin-order-details.css']
})
export class AdminOrderDetailsComponent implements OnInit {

  order: any;
  loading = true;

  constructor(
    private adminOrders: AdminOrdersService,
    private route: ActivatedRoute,
    private router: Router,
    private cd: ChangeDetectorRef,
    private snackbar: SnackbarService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.load(id);
  }

  load(id: number) {
    this.loading = true;

    this.adminOrders.getOrderById(id).subscribe({
      next: res => {
        this.order = res;
        this.loading = false;
        this.cd.markForCheck();
      },
      error: () => {
        this.snackbar.show('Failed to load order details', 'error');
        this.loading = false;
      }
    });
  }

  confirm() {
    this.adminOrders.confirmOrder(this.order.orderId)
      .subscribe(() => this.reload());
  }

  ship() {
    this.adminOrders.shipOrder(this.order.orderId)
      .subscribe(() => this.reload());
  }

  deliver() {
    this.adminOrders.deliverOrder(this.order.orderId)
      .subscribe(() => this.reload());
  }

  cancel() {
    if (!confirm('Cancel this order?')) return;
    this.adminOrders.cancelOrder(this.order.orderId)
      .subscribe(() => this.reload());
  }

  reload() {
    this.load(this.order.orderId);
  }

  back() {
    this.router.navigate(['/admin/orders']);
  }

  downloadInvoice() {
  const id = this.order.orderId;

  this.adminOrders.downloadInvoice(id).subscribe({
    next: (blob: Blob) => {

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${id}.pdf`;
      a.click();

      URL.revokeObjectURL(url);
    },
    error: () => {
      this.snackbar.show('Failed to download invoice', 'error');
    }
  });
}


}
