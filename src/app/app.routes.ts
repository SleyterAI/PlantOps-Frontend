import { Routes } from '@angular/router';

import { LoginPageComponent } from './features/user/pages/login-page/login-page.component';
import { FullPageComponent } from './layout/full-page/full-page.component';
import { StartComponent } from './features/start/start.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { ReportsComponent } from './features/reports/reports.component';
import { ProductsComponent } from './features/production/pages/products/products.component';
import { BatchsComponent } from './features/production/pages/batchs/batchs.component';
import { ProductionOrderComponent } from './features/production/pages/production-order/production-order.component';
import { LocationsComponent } from './features/dispatch/pages/locations/locations.component';
import { DispatchComponent } from './features/dispatch/pages/dispatch/dispatch.component';
import { QualityInspectionComponent } from './features/quality-control/pages/quality-inspection/quality-inspection.component';
import { UserComponent } from './features/user/pages/user/user.component';
import { HqInventoryComponent } from './features/inventory/pages/hq-inventory/hq-inventory.component';
import { InventoryMovementComponent } from './features/inventory/pages/inventory-movement/inventory-movement.component';
import { ReplacementClaimComponent } from './features/claims/pages/replacement-claim/replacement-claim.component';
import { DashboardPageComponent } from './features/dashboard/pages/dashboard-page/dashboard-page.component';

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
      { path: 'dashboard', component: DashboardPageComponent },

      { path: 'batchs', component: BatchsComponent},
      { path: 'production-orders', component: ProductionOrderComponent},
      { path: 'products', component: ProductsComponent},

      { path: 'hq-inventory', component: HqInventoryComponent },
      { path: 'inventory-movements', component: InventoryMovementComponent },

      { path: 'quality-inspection', component: QualityInspectionComponent },

      { path: 'dispatch', component: DispatchComponent },
      { path: 'location', component: LocationsComponent },

      { path: 'claims', component: ReplacementClaimComponent},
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
