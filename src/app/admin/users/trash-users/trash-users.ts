import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminUsersService } from '../admin-users.service';

@Component({
  selector: 'app-trash-users',
   standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trash-users.html',
  styleUrl: './trash-users.css',
})
export class TrashUsersComponent implements OnInit {

  users = signal<any[]>([]);
  totalPages = signal<number>(0);
  loading = signal<boolean>(false);

  search = '';
  page = 0;
  size = 10;

  constructor(private adminService: AdminUsersService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);

    this.adminService.getDeletedUsers(this.search, this.page, this.size)
      .subscribe(res => {
        this.users.set(res.content);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      });
  }

  changePage(p: number) {
    if (p < 0 || p >= this.totalPages()) return;
    this.page = p;
    this.loadUsers();
  }

  restoreUser(id: number) {
    if (!confirm('Restore this user?')) return;

    this.adminService.restoreUser(id)
      .subscribe(() => this.loadUsers());
  }

  hardDelete(id: number) {
    if (!confirm('This will permanently delete the user. This cannot be undone. Continue?')) return;

    this.adminService.hardDelete(id)
      .subscribe(() => this.loadUsers());
  }
}