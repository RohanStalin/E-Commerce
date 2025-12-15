import { Injectable, signal } from '@angular/core';

export interface SnackbarMessage {
  text: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

@Injectable({ providedIn: 'root' })
export class SnackbarService {
  snackbar = signal<SnackbarMessage | null>(null);

  show(text: string, type: SnackbarMessage['type'] = 'info') {
    this.snackbar.set({ text, type });

    // auto-dismiss after 3 seconds
    setTimeout(() => this.snackbar.set(null), 3000);
  }
}
