import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrdersService } from '../../core/services/public/orders.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OrderDTO } from '../../core/models/order.model';
import { SnackbarService } from '../../shared/snackbar/snackbar.service';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [CommonModule,RouterLink],
  templateUrl: './order-details.html',
  styleUrls: ['./order-details.css']
})
export class OrderDetailsComponent implements OnInit {

  order: OrderDTO | null = null;
  loading = true;
  orderId!: number;

  constructor(
    private ordersService: OrdersService,
    private route: ActivatedRoute,
    private router: Router,
    private cd: ChangeDetectorRef,
    private snackbar: SnackbarService

  ) {}

  ngOnInit(): void {
    this.orderId = Number(this.route.snapshot.paramMap.get('id'));
    console.log('ORDER STATUS:', this.order?.status);
console.log('RETURN STATUS:', this.order?.returnStatus);

    this.ordersService.getOrderById(this.orderId).subscribe({
      next: (res: OrderDTO) => {
        this.order = res;
        this.loading = false;
        this.cd.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.snackbar.show('Failed to load order details', 'error');
      }
    });
  }

   // ✅ Correct cancel rules: PLACED or CONFIRMED only
  canCancel(): boolean {
    if (!this.order) return false;
    return this.order.status === 'PLACED' || this.order.status === 'CONFIRMED';
  }

cancelOrder() {
    if (!this.order) return;

    if (!confirm("Are you sure you want to cancel this order?")) return;

    this.ordersService.cancelOrder(this.orderId).subscribe({
      next: () => {
        this.snackbar.show('Order cancelled successfully', 'success');
        this.load();   // ✅ reload instead of navigating away
      },
      error: () => {
        this.snackbar.show('Failed to cancel order', 'error');
      }
    });
  }

  private load() {
    this.loading = true;

    this.ordersService.getOrderById(this.orderId).subscribe({
      next: (res: OrderDTO) => {
        this.order = res;
        this.loading = false;
        this.cd.markForCheck();
      },
      error: () => {
        this.loading = false;
      }
    });
  }

 downloadInvoice() {
  if (!this.order) {
    this.snackbar.show('Order not loaded', 'error');
    return;
  }
  const id = this.order.orderId;

  this.ordersService.downloadInvoice(id).subscribe({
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

canReturn(): boolean {
  if (!this.order) return false;

  return (
    this.order.status === 'DELIVERED' &&
    this.order.returnStatus === 'NONE'
  );
}

requestReturn() {
  const reason = prompt("Enter return reason (optional):") || '';

  this.ordersService.requestReturn(this.orderId, reason).subscribe({
    next: () => {
      this.snackbar.show("Return request submitted", "success");
      this.load();
    },
    error: (err) => {
      console.error(err);
      this.snackbar.show("Return request failed", "error");
    }
  });
}

}
