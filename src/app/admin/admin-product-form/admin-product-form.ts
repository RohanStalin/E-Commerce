import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { CategoryAdminService, CategoryFlat } from '../../core/services/admin-services/category-admin.service';
import { signal, inject } from '@angular/core';




import {
  AdminProductService,
  AdminProductImage,
  AdminProduct
} from '../../core/services/admin-services/admin-product.service';
import { SnackbarService } from '../../shared/snackbar/snackbar.service';

@Component({
  selector: 'app-admin-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, DragDropModule],
  templateUrl: './admin-product-form.html',
  styleUrls: ['./admin-product-form.css']
})
export class AdminProductFormComponent implements OnInit {

  private categoryService = inject(CategoryAdminService);

categories = signal<CategoryFlat[]>([]);
loadingCategories = signal(false);


  form: any;

  loading = false;
  uploading = false;

  // multi-image gallery
  images: AdminProductImage[] = [];
  tempPublicIds: string[] = [];   // order matters

  constructor(
    private fb: FormBuilder,
    private adminSvc: AdminProductService,
    private router: Router,
    private route: ActivatedRoute,
    private cd: ChangeDetectorRef,
    private snackbar: SnackbarService
  ) {

    this.form = this.fb.group({
      id: [null as number | null],
      name: ['', Validators.required],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      brand: [''],
      stock: [0, [Validators.min(0)]],
      categoryId: [null, Validators.required]
    });
  }

  ngOnInit(): void {

    this.loadCategories();
    const idParam = this.route.snapshot.paramMap.get('id');

    if (idParam && idParam !== 'new') {
      const id = Number(idParam);
      this.loadProduct(id);

    }


  }

 loadCategories() {
  this.loadingCategories.set(true);

  this.categoryService.getFlatCategories().subscribe({
    next: (res) => {
      // ✅ Only ACTIVE categories should be used in product form
      // If your flat API already returns only active, no need to filter
      this.categories.set(res);
      this.loadingCategories.set(false);
    },
    error: () => {
      this.snackbar.show('Failed to load categories', 'error');
      this.loadingCategories.set(false);
    }
  });
}


  private loadProduct(id: number) {
    this.loading = true;
    this.adminSvc.getProduct(id).subscribe({
      next: (p: AdminProduct) => {
        this.form.patchValue({
          id: p.id ?? null,
          name: p.name,
          description: p.description ?? '',
          price: p.price,
          brand: p.brand ?? '',
          stock: p.stock ?? 0,
          categoryId: p.category?.id ?? null
        });

        this.images = (p.images ?? []).map(img => ({
          id: img.id,
          publicId: img.publicId,
          url: img.url,
          position: img.position
        }));

        this.tempPublicIds = this.images.map(i => i.publicId);
        this.loading = false;
        this.cd.markForCheck();
      },
      error: err => {
        console.error('Failed to load product', err);
        this.loading = false;
        this.snackbar.show(err.message || 'Failed to load product', 'error');
      }
    });
  }

  // ---------- IMAGE HANDLING ----------

  onFilesSelected(event: Event) {
    console.log('Files selected', event);
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    console.log('Selected files:', input.files);
    const files = Array.from(input.files);
    this.uploading = true;

    // simple sequential upload
    let chain = Promise.resolve();
    files.forEach(file => {
      chain = chain.then(() => this.uploadSingleFile(file));
    });

    chain.finally(() => {
      this.uploading = false;
      input.value = '';  // reset input
      this.cd.markForCheck();
    });
  }

  private uploadSingleFile(file: File): Promise<void> {
    return new Promise((resolve) => {
      this.adminSvc.uploadTempImage(file).subscribe({
        next: (img: AdminProductImage) => {
          console.log('Uploaded image', img);
          this.images.push(img);
          this.tempPublicIds = this.images.map(i => i.publicId);
          this.cd.markForCheck();
          resolve();
        },
        error: err => {
          console.error('Upload failed', err);
          this.snackbar.show(`Failed to upload image: ${file.name}`, 'error');
          resolve(); // continue others
        }
      });
    });
  }

  removeImage(index: number) {
    const img = this.images[index];
    // Optimistic removal from UI
    this.images.splice(index, 1);
    this.tempPublicIds = this.images.map(i => i.publicId);

    if (!img.id) return; // temp image → only UI delete


    this.adminSvc.deleteImage(img.id).subscribe({
      next: () => {
        // success
      },
      error: err => {

        this.snackbar.show('Failed to delete image', 'error');
      }
    });
  }

  // drag & drop reorder
  drop(event: CdkDragDrop<AdminProductImage[]>) {

     if (!this.form.value.id) return; // 🚫 block before save

    moveItemInArray(this.images, event.previousIndex, event.currentIndex);
    this.tempPublicIds = this.images.map(i => i.publicId);

    const productId = this.form.value.id;
    if (productId) {
      this.adminSvc.reorderImages(productId, this.tempPublicIds).subscribe({
        next: () => {
          // success
        },
        error: err => {
          console.error('Reorder failed', err);
          this.snackbar.show(err.message || 'Failed to reorder images', 'error');
        }
      });
    }
  }

  setAsPrimary(index: number) {
    if (index === 0) return;

    const img = this.images.splice(index, 1)[0];
    this.images.unshift(img);
    this.tempPublicIds = this.images.map(i => i.publicId);

    const productId = this.form.value.id;
    if (productId) {
      this.adminSvc.reorderImages(productId, this.tempPublicIds).subscribe(
        {
          next: () => {
            // success      
          },
          error: err => {
            console.error('Set as primary failed', err);
            this.snackbar.show(err.message || 'Failed to set primary image', 'error');
          }
        }
      );
    }
  }

  // ---------- SAVE PRODUCT ----------

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.value;

    const payload: any = {
      name: value.name,
      description: value.description,
      price: value.price,
      brand: value.brand,
      stock: value.stock,
      rating: value.rating ?? 0,
      categoryId: value.categoryId,
      tempImagePublicIds: this.tempPublicIds  // KEY for multi-image
    };

    const id = value.id;
    this.loading = true;

    if (id) {
      this.adminSvc.updateProduct(id, payload).subscribe({
        next: () => {
          this.loading = false;
          this.snackbar.show('Product updated', 'success');
          this.router.navigate(['/admin/products']);
        },
        error: err => {
          console.error('Update failed', err);
          this.loading = false;
          this.snackbar.show(err.message || 'Update failed', 'error');
        }
      });
    } else {
      this.adminSvc.createProduct(payload).subscribe({
        next: () => {
          this.loading = false;

          this.snackbar.show('Product created', 'success');
            this.router.navigate(['/admin/products']);
        },
        error: err => {
          console.error('Create failed', err);
          this.loading = false;
          this.snackbar.show(err.message || 'Create failed', 'error');
        }
      });
    }
  }
}
