import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-user-status-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-status-badge.html' ,
  styleUrls: ['./user-status-badge.css']
})
export class UserStatusBadgeComponent {
  @Input() status!: string;
}
