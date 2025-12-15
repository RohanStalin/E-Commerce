// components/reviews-list/reviews-list.component.ts
import { AsyncPipe, CommonModule, NgFor } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReviewsService } from '../../../core/services/public/reviews.service';
import { ReviewResponse, Paged } from '../../../core/models/review.model';
import { ReviewFormComponent } from '../review-form/review-form';
import { StarRatingComponent } from '../star-rating/star-rating';
import { HttpClientModule } from '@angular/common/http';
import { SnackbarService } from '../../../shared/snackbar/snackbar.service';


@Component({
  selector: 'app-reviews-list',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, ReviewFormComponent, StarRatingComponent],
  templateUrl: './reviews-list.html',
  styleUrls: ['./reviews-list.css']
})
export class ReviewsListComponent implements OnInit {

  // Inputs (in real use these would be @Input productId)
  @Input() productId!: number;
  page = 0;
  size = 6;
  sort: 'newest' | 'oldest' | 'high' | 'low' = 'newest';
  filterRating: number | null = null;

  loading = signal(false);
  reviews = signal<ReviewResponse[]>([]);
  totalPages = signal(0);
  totalElements = signal(0);

  // editing
  editingReview: ReviewResponse | null = null;
  showForm = false;
  currentUserEmail = ''; // ideally obtain from auth service; used to show edit button

  constructor(private reviewsService: ReviewsService,
  private snackbar: SnackbarService,
  private cd: ChangeDetectorRef) { }

  ngOnInit(): void {
    if (!this.productId) {
      console.error("ReviewsListComponent: productId not provided");
      return;
    }

    this.load();
    // optionally load current user from auth service
  }

  load(page = this.page) {
    this.loading.set(true);
    this.reviewsService.getReviewsPaged(this.productId, this.filterRating ?? undefined, page, this.size, this.sort)
      .subscribe({
        next: (p: Paged<ReviewResponse>) => {
          this.reviews.set(p.content);
          this.totalPages.set(p.totalPages);
          this.totalElements.set(p.totalElements);
          this.page = p.number;
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
            
        }
      });
  }

  changeSort(s: 'newest' | 'oldest' | 'high' | 'low') {
    this.sort = s;
    this.load(0);
  }

  changeFilterRating(r: number | null) {
    this.filterRating = r;
    this.load(0);
  }

  startCreate() {
    this.editingReview = null;
    this.showForm = true;
  }

  startEdit(r: ReviewResponse) {
    this.editingReview = r;
    this.showForm = true;
  }

  submitCreate(payload: { rating: number; comment?: string }) {
    this.reviewsService.addReview(this.productId, payload).subscribe({
      next: () => {
        this.showForm = false;
        this.load(0); this.cd.detectChanges();

      },
      error: (err) => {
        this.snackbar.show(err?.error?.message || 'Failed to add review', 'error');
        this.showForm = false;
        this.cd.detectChanges();
      }
    });
  }

  submitEdit(payload: { rating: number; comment?: string }) {
    if (!this.editingReview) return;
    this.reviewsService.updateReview(this.productId, this.editingReview.id, payload).subscribe({
      next: () => { this.showForm = false; this.editingReview = null; this.load(this.page); 
        this.cd.detectChanges();
      },
      error: (err) => { 
        this.snackbar.show(err?.error?.message || 'Failed to update review', 'error'); 
        this.showForm = false; 
        this.cd.detectChanges();
      }
    });
  }

  cancelForm() {
    this.showForm = false;
    this.editingReview = null;
  }

  deleteReview(r: ReviewResponse) {
    if (!confirm('Delete review?')) return;
    this.reviewsService.deleteReview(this.productId, r.id).subscribe({
      next: () => this.load(this.page),
      error: (err) => { 
        this.snackbar.show(err?.error?.message || 'Failed to delete review', 'error'); 
      }
    });
  }

  isOwnedByCurrentUser(r: ReviewResponse) {
    return this.currentUserEmail && r.userEmail === this.currentUserEmail;
  }


}
