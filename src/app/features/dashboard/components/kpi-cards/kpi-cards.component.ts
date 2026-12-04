import { Component, input } from '@angular/core';
import { KpiResponse } from '../../models/dashboard.interface';

@Component({
  selector: 'app-kpi-cards',
  templateUrl: './kpi-cards.component.html',
  styleUrl: './kpi-cards.component.css'
})
export class KpiCardsComponent {
  kpis = input<KpiResponse | null>(null);
  isLoading = input<boolean>(false);
}
