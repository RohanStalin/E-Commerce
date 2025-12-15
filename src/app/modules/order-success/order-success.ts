import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { OrdersService } from '../../core/services/public/orders.service';
import { OrderDTO } from '../../core/models/order.model';
import { SnackbarService } from '../../shared/snackbar/snackbar.service';

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-success.html',
  styleUrl: './order-success.css'
})
export class OrderSuccessComponent implements OnInit {

  order: OrderDTO | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ordersService: OrdersService,
    private cd: ChangeDetectorRef,
    private snackbar: SnackbarService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.ordersService.getOrderById(id).subscribe({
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

  goToOrders() {
    this.router.navigate(['/orders']);
  }

  continueShopping() {
    this.router.navigate(['/products']);
  }
}
