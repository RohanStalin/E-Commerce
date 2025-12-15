import { Component } from '@angular/core';
import { NgIf, NgClass, CommonModule } from '@angular/common';
import { SnackbarService } from '../snackbar.service';

@Component({
  selector: 'app-snackbar',
  standalone: true,
  imports: [NgIf, NgClass,CommonModule],
  templateUrl: './snackbar.html',
  styleUrl: './snackbar.css',
})
export class SnackbarComponent {
  constructor(public snackbarService: SnackbarService) {}
}