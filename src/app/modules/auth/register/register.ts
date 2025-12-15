import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { SnackbarService } from '../../../shared/snackbar/snackbar.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {

  // FORM as signals
  username = signal('');
  password = signal('');


  loading = signal(false);

  constructor(private auth: AuthService, private router: Router, private snackbar: SnackbarService) {}

  register() {
    if (!this.username() || !this.password()) {
      this.snackbar.show('Username and password are required.', 'error');
      return;
    }

    this.loading.set(true);

    this.auth.register({
      username: this.username(),
      password: this.password()
    }).subscribe({
      next: (res) => {

        this.snackbar.show(res?.message || 'Registration successful! Redirecting to login...', 'success');
        this.loading.set(false);

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1200);
      },
      error: (err) => {
        console.log('ERR RECEIVED ===>', err);
        console.log("err.error type:", typeof err.error);
        this.snackbar.show(err?.error?.message || 'Registration failed. Please try again.', 'error');
        this.loading.set(false);
      }
    });
  }
}
