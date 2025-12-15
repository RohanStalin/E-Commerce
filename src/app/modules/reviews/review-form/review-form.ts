import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ReviewRequest, ReviewResponse } from '../../../core/models/review.model';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { StarRatingComponent } from "../star-rating/star-rating";
import { SnackbarService } from '../../../shared/snackbar/snackbar.service';

@Component({
  selector: 'app-review-form',
  imports: [FormsModule, CommonModule, StarRatingComponent],
  templateUrl: './review-form.html',
  styleUrl: './review-form.css',
})
export class ReviewFormComponent implements OnInit {
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() initial?: ReviewResponse | null = null;
  @Output() onSubmit = new EventEmitter<ReviewRequest>();
  @Output() onCancel = new EventEmitter<void>();

  model: ReviewRequest = { rating: 5, comment: '' };
  submitting = false;

  constructor(
    private snackbar: SnackbarService
  ) {}


  ngOnInit(): void {
    if (this.mode === 'edit' && this.initial) {
      this.model = { rating: this.initial.rating, comment: this.initial.comment };
    }
  }

  submit() {
    if (!this.model || this.model.rating < 1 || this.model.rating > 5) {
      this.snackbar.show('Please provide a valid rating between 1 and 5.', 'warning');
      return;
    }
    this.submitting = true;
    this.onSubmit.emit(this.model);
    // parent should reset submitting when network returns
  }

  cancel() {
    this.onCancel.emit();
  }
}
