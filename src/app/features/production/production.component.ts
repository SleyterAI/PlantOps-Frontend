import { Component, inject } from '@angular/core';
import { ProductionOrderService } from './services/production-order.service';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductionOrderResponse } from './models/production-order.interface';
import { Router } from '@angular/router';

@Component({
  selector: 'app-production',
  imports: [],
  templateUrl: './production.component.html',
  styleUrl: './production.component.css',
})
export class ProductionComponent {
  private router = inject(Router);
  private readonly productionOrderService = inject(ProductionOrderService);

  readonly productionResource = rxResource({
    stream: () => this.productionOrderService.getAll()
  });

  onViewProduct(product: ProductionOrderResponse){

  }

  onEditProduct(product: ProductionOrderResponse){}
}
