import { Routes } from '@angular/router';

import { LoginPageComponent } from './features/user/pages/login-page/login-page.component';
import { FullPageComponent } from './layout/full-page/full-page.component';
import { StartComponent } from './features/start/start.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { InventoryComponent } from './features/inventory/inventory.component';
import { ClaimsComponent } from './features/claims/claims.component';
import { ReportsComponent } from './features/reports/reports.component';
import { ProductsComponent } from './features/production/pages/products/products.component';
import { BatchsComponent } from './features/production/pages/batchs/batchs.component';
import { ProductionOrderComponent } from './features/production/pages/production-order/production-order.component';
import { LocationsComponent } from './features/dispatch/pages/locations/locations.component';
import { DispatchComponent } from './features/dispatch/pages/dispatch/dispatch.component';
import { QualityInspectionComponent } from './features/quality-control/pages/quality-inspection/quality-inspection.component';
import { UserComponent } from './features/user/pages/user/user.component';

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

      { path: 'batchs', component: BatchsComponent},
      { path: 'production-orders', component: ProductionOrderComponent},
      { path: 'products', component: ProductsComponent},

      { path: 'inventory', component: InventoryComponent },
      { path: 'quality-inspection', component: QualityInspectionComponent },

      { path: 'dispatch', component: DispatchComponent },
      { path: 'location', component: LocationsComponent },

      { path: 'claims', component: ClaimsComponent},
      { path: 'reports', component: ReportsComponent },
      { path: 'my-perfil',component: UserComponent },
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
      { path: 'orders/:id', component: OrderDetailAdminComponent },
      { path: 'users', component: UsersComponent },*/
    ]
  }
];
