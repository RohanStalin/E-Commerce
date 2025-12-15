import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { SnackbarService } from '../../../shared/snackbar/snackbar.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {

  form = {
    username: '',
    password: ''
  };


  constructor(private auth: AuthService, 
    private router: Router, 
    private snackbar: SnackbarService) {}

  login() {
    this.auth.login(this.form).subscribe({
      next: (res: any) => {
        const token = res.jwtToken;
        this.auth.saveToken(token);


          const redirect = this.auth.getRedirectUrl();
      if (redirect) {
        this.auth.clearRedirectUrl();
        this.router.navigateByUrl(redirect);
        return;
      }
      
        this.router.navigate([this.auth.redirectAfterLogin()]);


      },
      error: (err: any) => {
        console.log('Login failed:', err);
        this.snackbar.show(err?.error?.message || 'Login failed', 'error');
      }
    });
  }
}
