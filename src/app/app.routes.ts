import { Routes } from '@angular/router';

import { LoginPageComponent } from './features/user/pages/login-page/login-page.component';
import { FullPageComponent } from './layout/full-page/full-page.component';
import { StartComponent } from './features/start/start.component';
import { MyPerfilComponent } from './features/user/components/my-perfil/my-perfil.component';
import { UsersComponent } from './features/user/components/users/users.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ProductionComponent } from './features/production/production.component';
import { InventoryComponent } from './features/inventory/inventory.component';
import { QualityControlComponent } from './features/quality-control/quality-control.component';
import { DispatchComponent } from './features/dispatch/dispatch.component';
import { ClaimsComponent } from './features/claims/claims.component';
import { ReportsComponent } from './features/reports/reports.component';
import { ProductsComponent } from './features/production/pages/products/products.component';

export const routes: Routes = [
  {
    path: '', redirectTo: 'login', pathMatch: 'full'
  },
  {
    path: 'login', component: LoginPageComponent
  },
  {
    path: '', component: FullPageComponent,
    canActivate: [authGuard],
    children: [
      { path: '',redirectTo: 'start',pathMatch: 'full' },
      { path: 'start', component: StartComponent },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'production', component: ProductionComponent},
      { path: 'inventory', component: InventoryComponent },
      { path: 'quality', component: QualityControlComponent },
      { path: 'dispatch', component: DispatchComponent },
      { path: 'claims', component: ClaimsComponent},
      { path: 'reports', component: ReportsComponent },
      { path: 'my-perfil',component: MyPerfilComponent },
    ]
  },
  {
    path: 'admin', component: FullPageComponent,
    canActivate: [adminGuard],
    children: [
      /*{ path: '', redirectTo: 'returns', pathMatch: 'full' },
      { path: 'returns', component: ReturnsComponent },
      { path: 'returns/check-detail/:id', component: CheckDetailComponent },
      { path: 'returns/view-detail/:id', component: ViewDetailComponent },
      { path: 'orders', component: OrdersComponent },
      { path: 'orders/:id', component: OrderDetailAdminComponent },*/
      { path: 'users', component: UsersComponent },
    ]
  }
];
