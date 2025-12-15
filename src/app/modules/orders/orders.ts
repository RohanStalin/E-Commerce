import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrdersService } from '../../core/services/public/orders.service';
import { Router, RouterLink } from '@angular/router';
import { OrderDTO } from '../../core/models/order.model';
import { SnackbarService } from '../../shared/snackbar/snackbar.service';


@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class OrdersComponent implements OnInit {

  orders: OrderDTO[] = [];
  loading = true;

  constructor(
    private ordersService: OrdersService,
    private router: Router,
    private cd: ChangeDetectorRef,
    private snackbar: SnackbarService
  ) {}

  ngOnInit(): void {
    this.ordersService.getMyOrders().subscribe({
      next: (res: OrderDTO[]) => {
        console.log(res);
        this.orders = res;
        this.loading = false;
        this.cd.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.snackbar.show('Failed to load orders', 'error');
      }
    });
  }

  viewOrder(id: number) {
    this.router.navigate(['/orders', id]);
  }
}
