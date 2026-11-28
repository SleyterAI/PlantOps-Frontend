import { Component, inject } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { Router } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductResponse } from '../../models/product.interface';

@Component({
  selector: 'app-products',
  imports: [],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent {
  private router = inject(Router);
  private readonly productService = inject(ProductService);

  readonly productResource = rxResource({
    stream: () => this.productService.findAll()
  });

  onViewProduct(product: ProductResponse){

  }

  onEditProduct(product: ProductResponse){}
}
