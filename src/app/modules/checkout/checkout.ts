import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AddressService } from '../../core/services/public/address.service';
import { CartService } from '../../core/services/public/cart.service';
import { CheckoutService } from '../../core/services/public/checkout.service';
import { AuthService } from '../../core/services/auth.service';
import { loadRazorpayScript } from '../../core/utils/load-razorpay';
import { PaymentService } from '../../core/services/public/payment.service';
import { firstValueFrom } from 'rxjs';
import { SnackbarService } from '../../shared/snackbar/snackbar.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,FormsModule],
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.css']
})
export class CheckoutComponent implements OnInit {

  addAddressForm!: FormGroup;


  constructor(
    private cd: ChangeDetectorRef,
    private fb: FormBuilder,
    private addressService: AddressService,
    private cartService: CartService,
    private checkoutService: CheckoutService,
    private paymentService: PaymentService,
    private auth: AuthService,
    private router: Router,
    private snackbar: SnackbarService
  ) {

    this.addAddressForm = this.fb.group({
    fullName: ['', Validators.required],
    phone: ['', Validators.required],
    street: ['', Validators.required],
    city: ['', Validators.required],
    state: ['', Validators.required],
    postalcode: ['', Validators.required],
    country: ['', Validators.required]
  });
  }

  addresses: any[] = [];
  selectedAddressId: number | null = null;

  cart: any = { items: [], totalPrice: 0 };
  loading = true;
  placing = false;

    paymentMethod: 'COD' | 'ONLINE' = 'COD';

 

  

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadAddresses();
    this.loadCart();
    
  }

  loadAddresses() {
    this.addressService.list().subscribe({
      next: (res: any[]) => {
        console.log(res);
        this.addresses = res;
        if (this.addresses.length > 0) {
          this.selectedAddressId = this.addresses[0].id;
        }
        this.cd.detectChanges();
      }
    });
  }

  loadCart() {
    this.cartService.loadCart().subscribe({
      next: (cart: any) => {
        this.cart = cart;
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  addAddress() {
    if (this.addAddressForm.invalid) {
      this.addAddressForm.markAllAsTouched();
      this.cd.detectChanges();
      return;
    }
    console.log(this.addAddressForm.value);

    this.addressService.add(this.addAddressForm.value).subscribe({
      next: (res: any) => {
        this.addAddressForm.reset();
        this.loadAddresses();
        this.cd.detectChanges();
      }
    });
  }

  placeOrderCOD() {
    if (!this.selectedAddressId) {
      this.snackbar.show("Select address.", "error");
      return;
    }

    this.placing = true;

    this.checkoutService.placeOrderCOD(this.selectedAddressId).subscribe({
      next: (order: any) => {
        const id = order.orderId;
        this.cartService.loadCart().subscribe();
        this.router.navigate(['/order-success', id]);
      },
      error: () => {
        this.snackbar.show("Failed to place order.", "error");
        this.placing = false;
      }
    });
  }


  async payOnline() {
    if (!this.selectedAddressId) {
      this.snackbar.show("Select address.", "error");
      return;
    }

    this.placing = true;

    try {
      // 1. Create Razorpay order
      const rzpOrder = await firstValueFrom(
  this.paymentService.createOrder(this.selectedAddressId)
);


      // 2. Load SDK
      await loadRazorpayScript();

      // convert rupees → paise (Razorpay requirement)
      const amountPaise = Math.round(rzpOrder.amount * 100);

      // 3. Razorpay options
      const options: any = {
        key: rzpOrder.key,
        amount: amountPaise,
        currency: rzpOrder.currency,
        order_id: rzpOrder.razorpayOrderId,
        name: 'E-Commerce Store',
        description: 'Order Payment',
        handler: (response: any) => {
          this.verifyPayment(response, rzpOrder.addressId);
        },
        modal: {
          ondismiss: () => { this.placing = false; }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();

    } catch (err) {
      console.error(err);
      this.snackbar.show("Failed to initiate payment.", "error");
      this.placing = false;
    }
  }

  verifyPayment(rzpResponse: any, addressId: number) {
    const payload = {
      razorpayOrderId: rzpResponse.razorpay_order_id,
      razorpayPaymentId: rzpResponse.razorpay_payment_id,
      razorpaySignature: rzpResponse.razorpay_signature,
      addressId: addressId
    };

    this.paymentService.verifyPayment(payload).subscribe({
      next: (order: any) => {
        const id = order.orderId;
        this.cartService.loadCart().subscribe();
        this.router.navigate(['/order-success', id]);
      },
      error: () => {
        this.snackbar.show("Payment verification failed.", "error");
        this.placing = false;
      }
    });
  }

  // FINAL DECISION HANDLER
  proceedPayment() {
    if (this.paymentMethod === 'COD') {
      this.placeOrderCOD();
    } else {
      this.payOnline();
    }
  }
}
