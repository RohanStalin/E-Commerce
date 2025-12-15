import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'wishlist-heart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span 
      (click)="toggle()"
      style="cursor: pointer; font-size: 22px;"
      [style.color]="active ? 'red' : '#777'"
    >
      {{ active ? '❤️' : '🤍' }}
    </span>
  `
})
export class WishlistHeartComponent {

  @Input() active = false;
  @Output() toggleEvent = new EventEmitter<boolean>();

  toggle() {
    this.active = !this.active;
    this.toggleEvent.emit(this.active);
  }
}
