export interface AdminUser {
  id: number;
  username: string;
  fullName: string;
  avatarUrl: string | null;
  roles: string[];
  status: 'ACTIVE' | 'BLOCKED' | 'PENDING';
  createdAt: string;
  updatedAt: string | null;
}
