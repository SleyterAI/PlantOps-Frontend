import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { BatchService } from '../../services/batch.service';

@Component({
  selector: 'app-batchs',
  imports: [],
  templateUrl: './batchs.component.html',
  styleUrl: './batchs.component.css',
})
export class BatchsComponent {
  private readonly batchService = inject(BatchService);

  readonly batchesResource = rxResource({
    stream: () => this.batchService.findAll()
  });
}
