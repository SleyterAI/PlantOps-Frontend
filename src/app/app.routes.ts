import { Routes } from '@angular/router';

import { LoginPageComponent } from './features/user/pages/login-page/login-page.component';
import { FullPageComponent } from './layout/full-page/full-page.component';
import { StartComponent } from './features/start/start.component';
import { authGuard } from './core/guards/auth.guard';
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
import { roleGuard } from './core/guards/role.guard';
import { UserRole } from './features/user/models/user.interface';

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
    canActivateChild: [roleGuard],
    children: [
      { path: '', redirectTo: 'start', pathMatch: 'full' },
      { path: 'start', component: StartComponent,
        data: {
          roles: [UserRole.ADMIN, UserRole.CALIDAD, UserRole.OPERARIO]
        }
      },
      { path: 'dashboard', component: DashboardPageComponent,
        data: {
          roles: [ UserRole.ADMIN ]
        }
      },

      { path: 'batchs', component: BatchsComponent,
        data: {
          roles: [UserRole.OPERARIO]
        }
      },
      { path: 'production-orders', component: ProductionOrderComponent,
        data: {
          roles: [UserRole.OPERARIO]
        }
      },
      { path: 'products', component: ProductsComponent,
        data: {
          roles: [UserRole.OPERARIO]
        }
      },

      { path: 'hq-inventory', component: HqInventoryComponent,
        data: {
          roles: [UserRole.OPERARIO]
        }
      },
      { path: 'inventory-movements', component: InventoryMovementComponent,
        data: {
          roles: [UserRole.OPERARIO]
        }
      },

      { path: 'quality-inspection', component: QualityInspectionComponent,
        data: {
          roles: [UserRole.CALIDAD]
        }
      },

      { path: 'dispatch', component: DispatchComponent,
        data: {
          roles: [UserRole.OPERARIO]
        }
      },
      { path: 'location', component: LocationsComponent,
        data: {
          roles: [UserRole.OPERARIO]
        }
      },

      { path: 'claims', component: ReplacementClaimComponent,
        data: {
          roles: [UserRole.CALIDAD]
        }
      },
      { path: 'reports', component: ReportsComponent,
        data: {
          roles: [UserRole.ADMIN]
        }
      },
      { path: 'my-perfil',component: UserComponent,
        data: {
          roles: [UserRole.ADMIN, UserRole.CALIDAD, UserRole.OPERARIO]
        }
      },
    ]
  },
];
