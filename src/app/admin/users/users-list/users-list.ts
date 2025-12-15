import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserStatusBadgeComponent } from '../user-status-badge/user-status-badge';
import { AdminUser } from '../admin-user.model';
import { AdminUsersService } from '../admin-users.service';

@Component({
  selector: 'app-users-list',
   standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    UserStatusBadgeComponent
],
  templateUrl: './users-list.html',
  styleUrl: './users-list.css',
})
export class UsersListComponent implements OnInit {

  users = signal<AdminUser[]>([]);
  totalPages = signal<number>(0);
  loading = signal<boolean>(false);

  search = '';
  status = '';
  role = '';
  page = 0;
  size = 10;

  constructor(private adminService: AdminUsersService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

loadUsers() {
  this.loading.set(true);

  this.adminService
    .getUsers(this.search, this.role, this.status, this.page, this.size)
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

  updateStatus(id: number, status: string) {
    this.adminService.updateStatus(id, status)
      .subscribe(() => this.loadUsers());
  }

  deleteUser(id: number) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    this.adminService.softDelete(id)
      .subscribe(() => this.loadUsers());
  }

}
