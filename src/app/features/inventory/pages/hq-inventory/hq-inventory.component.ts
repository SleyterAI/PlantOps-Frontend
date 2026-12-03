import { Component, inject } from '@angular/core';
import { HqInventoryService } from '../../services/hq-inventory.service';
import { rxResource } from '@angular/core/rxjs-interop';
import { FefoStatus } from '../../models/hq-inventory.interface';

@Component({
  selector: 'app-hq-inventory',
  imports: [],
  templateUrl: './hq-inventory.component.html',
  styleUrl: './hq-inventory.component.css',
})
export class HqInventoryComponent {
  private readonly hqInventoryService = inject(HqInventoryService);

  readonly FefoStatus = FefoStatus;

  readonly hqInventoryResource = rxResource({
    stream: () => this.hqInventoryService.findAll()
  });
}
