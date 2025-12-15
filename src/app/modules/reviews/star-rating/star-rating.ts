import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  imports: [CommonModule],
  templateUrl: './star-rating.html',
  styleUrls: ['./star-rating.css'],
})
export class StarRatingComponent {
  @Input() value = 0;        // current rating 0..5
  @Input() max = 5;
  @Output() valueChange = new EventEmitter<number>();

  get stars() { return new Array(this.max); }

  setRating(n: number) {
    this.value = n;
    this.valueChange.emit(this.value);
  }
}
