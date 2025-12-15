import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [

  {
    path: 'home',
    loadComponent: () => import('./modules/home/home').then((m) => m.Home),
  },
  {
    path: 'login',
    loadComponent: () => import('./modules/auth/login/login').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./modules/auth/register/register').then((m) => m.RegisterComponent),
  },

  {
    path: 'products',
    loadComponent: () =>
      import('./modules/product/products/products').then((m) => m.ProductsComponent),
  },

  {
    path: 'products/:id',
    loadComponent: () =>
      import('./modules/product/product-details/product-details').then((m) => m.ProductDetails),
  },

  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () => import('./modules/cart/cart').then((m) => m.CartComponent),
  },
  {
    path: 'order-success/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./modules/order-success/order-success').then((m) => m.OrderSuccessComponent),
  },

  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () => import('./modules/checkout/checkout').then((m) => m.CheckoutComponent),
  },

  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () => import('./modules/orders/orders').then((m) => m.OrdersComponent),
  },

  {
    path: 'orders/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./modules/order-details/order-details').then((m) => m.OrderDetailsComponent),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./modules/profile/profile').then((m) => m.ProfileComponent),
  },
  {
    path: 'products/:id/reviews',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./modules/reviews/reviews-list/reviews-list').then((m) => m.ReviewsListComponent),
  },
  {
    path: 'wishlist',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./modules/wishlist/wishlist').then((m) => m.WishlistComponent),
  },

  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [

      {
      path: '',
      redirectTo: 'home',
      pathMatch: 'full',
    },
      {
        path: 'home',
        loadComponent: () =>
          import('./admin/admin-home/admin-home').then((m) => m.AdminHomeComponent),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./admin/admin-products/admin-products').then((m) => m.AdminProductsComponent),
      },
      {
        path: 'products/new',
        loadComponent: () =>
          import('./admin/admin-product-form/admin-product-form').then(
            (m) => m.AdminProductFormComponent
          ),
      },
      {
        path: 'products/:id/edit',
        loadComponent: () =>
          import('./admin/admin-product-form/admin-product-form').then(
            (m) => m.AdminProductFormComponent
          ),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./admin/admin-category/admin-category').then((m) => m.CategoryAdminPageComponent),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./admin/admin-orders/admin-orders').then((m) => m.AdminOrdersComponent),
      },
      {
        path: 'orders/:id',
        loadComponent: () =>
          import('./admin/admin-order-details/admin-order-details').then(
            (m) => m.AdminOrderDetailsComponent
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./admin/users/users-list/users-list').then((m) => m.UsersListComponent),
      },
      {
        path: 'users/trash',
        loadComponent: () =>
          import('./admin/users/trash-users/trash-users').then((m) => m.TrashUsersComponent),
      },
    ],
  },

  // DEFAULT AFTER LOGIN
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },

  { path: '**', redirectTo: 'products' },
];
