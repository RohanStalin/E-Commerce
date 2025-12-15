import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  CategoryAdminService,
  CategoryResponse,
  CategoryFlat,
  CategoryCreateRequest,
  CategoryUpdateRequest
} from '../../core/services/admin-services/category-admin.service';
import { SnackbarService } from '../../shared/snackbar/snackbar.service';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-category.html',
  styleUrls: ['./admin-category.css']
})
export class CategoryAdminPageComponent {

  private categoryService = inject(CategoryAdminService);

  tree = signal<CategoryResponse[]>([]);
  flat = signal<CategoryFlat[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  // Form state
  editingId = signal<number | null>(null);
  name = signal('');
  parentId = signal<number | null>(null);
  active = signal(true);

  constructor(private snackbar: SnackbarService) {
    this.loadTree();
    this.loadFlat();
  }

  loadTree() {
    this.loading.set(true);
    this.categoryService.getCategoryTree().subscribe({
      next: res => {
        this.tree.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load category tree');
        this.loading.set(false);
      }
    });
  }

  loadFlat() {
    this.categoryService.getFlatCategories().subscribe({
      next: res => this.flat.set(res)
    });
  }

  startCreate(parentId: number | null = null) {
    this.editingId.set(null);
    this.name.set('');
    this.parentId.set(parentId);
    this.active.set(true);
  }

  startEdit(cat: CategoryResponse) {
    this.editingId.set(cat.id);
    this.name.set(cat.name);
    this.parentId.set(cat.parentId);
    this.active.set(cat.active);
  }

  cancel() {
    this.editingId.set(null);
    this.name.set('');
    this.parentId.set(null);
    this.active.set(true);
  }

  save() {
    if (!this.name().trim()) {
      this.snackbar.show('Name is required', 'warning');
      return;
    }

    const reqBase = {
      name: this.name(),
      parentId: this.parentId(),
      active: this.active()
    };

    if (this.editingId()) {
      const req: CategoryUpdateRequest = reqBase;
      this.categoryService.updateCategory(this.editingId()!, req).subscribe({
        next: () => this.afterSave(),
        error: err => {
          this.snackbar.show(err.error || 'Update failed', 'error');
        }
      });
    } else {
      const req: CategoryCreateRequest = reqBase;
      this.categoryService.createCategory(req).subscribe({
        next: () => this.afterSave(),
        error: err => {
          this.snackbar.show(err.error || 'Create failed', 'error');
        }
      });
    }
  }

  afterSave() {
    this.cancel();
    this.loadTree();
    this.loadFlat();
  }

  delete(cat: CategoryResponse) {
    if (!confirm(`Delete "${cat.name}"?`)) return;

    this.categoryService.deleteCategory(cat.id).subscribe({
      next: () => this.afterSave(),
      error: err => this.snackbar.show(err.error || 'Delete failed', 'error')
    });
  }
}
