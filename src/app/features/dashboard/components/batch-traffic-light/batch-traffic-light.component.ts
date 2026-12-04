import { Component, input, output } from '@angular/core';
import { BatchTrafficLightResponse } from '../../models/dashboard.interface';

@Component({
  selector: 'app-batch-traffic-light',
  templateUrl: './batch-traffic-light.component.html',
  styleUrl: './batch-traffic-light.component.css'
})
export class BatchTrafficLightComponent {
  batches = input<BatchTrafficLightResponse[]>([]);
  isLoading = input<boolean>(false);
  reloadRequested = output<void>();
}
