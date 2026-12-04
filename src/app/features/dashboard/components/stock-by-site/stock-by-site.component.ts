import { Component, input, output } from '@angular/core';
import { SiteStockResponse } from '../../models/dashboard.interface';

@Component({
  selector: 'app-stock-by-site',
  templateUrl: './stock-by-site.component.html',
  styleUrl: './stock-by-site.component.css'
})
export class StockBySiteComponent {
  items = input<SiteStockResponse[]>([]);
  isLoading = input<boolean>(false);
  reloadRequested = output<void>();
}
