import { Component, input, output } from '@angular/core';
import { AlertResponse } from '../../models/dashboard.interface';

@Component({
  selector: 'app-alerts-panel',
  templateUrl: './alerts-panel.component.html',
  styleUrl: './alerts-panel.component.css'
})
export class AlertsPanelComponent {
  alerts = input<AlertResponse[]>([]);
  isLoading = input<boolean>(false);
  reloadRequested = output<void>();
}
