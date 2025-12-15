import { ChangeDetectorRef, Component, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule, NgIf } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/public/cart.service';
import { UserTokenPayload } from '../../core/services/auth.service';
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, NgIf],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class NavbarComponent {


  constructor(
    public auth: AuthService,
    private router: Router,
    private cartService: CartService,
    private cd: ChangeDetectorRef   // <-- add this
  ) {}

  cartCount = 0;

  ngOnInit() {
    
  this.cartService.cartCount$.subscribe(count => {
    this.cartCount = count;
     this.cd.detectChanges();
  });

   if (this.auth.isLoggedIn()) {
    this.cartService.loadCart()?.subscribe();
  }
}

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
