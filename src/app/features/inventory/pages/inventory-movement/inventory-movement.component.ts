import { Component, inject } from '@angular/core';
import { InventoryMovementService } from '../../services/inventory-movement.service';
import { rxResource } from '@angular/core/rxjs-interop';
import { SmallDatePipe } from '../../../../core/pipes/small-date.pipe';

@Component({
  selector: 'app-inventory-movements',
  imports: [SmallDatePipe],
  templateUrl: './inventory-movement.component.html',
  styleUrl: './inventory-movement.component.css',
})
export class InventoryMovementComponent {
  private readonly inventoryMovementService = inject(InventoryMovementService);

  readonly inventoryMovResource = rxResource({
    stream: () => this.inventoryMovementService.findAll()
  });

  retry(): void {
    this.inventoryMovResource.reload();
  }
}
