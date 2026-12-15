import { Component, computed, effect, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { InventoryMovementService } from '../../services/inventory-movement.service';
import { InventoryMovementResponse, MovementType } from '../../models/inventory-movement.interface'; // <-- ajusta la ruta si hace falta
import { SmallDatePipe } from '../../../../core/pipes/small-date.pipe';

@Component({
  selector: 'app-inventory-movements',
  imports: [SmallDatePipe],
  templateUrl: './inventory-movement.component.html',
  styleUrl: './inventory-movement.component.css',
})
export class InventoryMovementComponent {
  private readonly inventoryMovementService = inject(InventoryMovementService);

  readonly pageSize = 6;
  readonly movementTypeOptions = Object.values(MovementType);

  readonly inventoryMovResource = rxResource<InventoryMovementResponse[], void>({
    stream: () => this.inventoryMovementService.findAll()
  });

  // Búsqueda y filtros
  searchQuery = signal('');
  selectedProduct = signal<string>('ALL');
  selectedLocation = signal<string>('ALL');
  selectedType = signal<string>('ALL');
  selectedDate = signal<string>('');
  currentPage = signal(1);

  readonly productOptions = computed<string[]>(() => {
    const items = this.inventoryMovResource.value() ?? [];
    const unique = new Set<string>();
    for (const item of items) {
      if (item.productName) {
        unique.add(item.productName);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly locationOptions = computed<string[]>(() => {
    const items = this.inventoryMovResource.value() ?? [];
    const unique = new Set<string>();
    for (const item of items) {
      if (item.origin) {
        unique.add(item.origin);
      }
      if (item.destination) {
        unique.add(item.destination);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly filteredMovements = computed<InventoryMovementResponse[]>(() => {
    const items = this.inventoryMovResource.value() ?? [];
    const term = this.searchQuery().trim().toLowerCase();
    const product = this.selectedProduct();
    const type = this.selectedType();
    const location = this.selectedLocation();
    const dateFilter = this.selectedDate().trim();

    return items.filter((inv) => {
      if (product !== 'ALL' && inv.productName !== product) {
        return false;
      }

      if (type !== 'ALL' && String(inv.type) !== type) {
        return false;
      }

      if (location !== 'ALL' && inv.origin !== location && inv.destination !== location) {
        return false;
      }

      if (dateFilter && !(inv.date ?? '').startsWith(dateFilter)) {
        return false;
      }

      if (!term) {
        return true;
      }

      const haystack = [
        inv.username ?? '',
        inv.productName ?? '',
        inv.origin ?? '',
        String(inv.quantity ?? ''),
        inv.destination ?? '',
        String(inv.type ?? ''),
        inv.date ?? ''
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  });

  readonly totalPages = computed<number>(() => {
    const total = this.filteredMovements().length;
    return Math.max(1, Math.ceil(total / this.pageSize));
  });

  readonly paginatedMovements = computed<InventoryMovementResponse[]>(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const startIndex = (page - 1) * this.pageSize;
    return this.filteredMovements().slice(startIndex, startIndex + this.pageSize);
  });

  readonly paginationSummary = computed(() => {
    const total = this.filteredMovements().length;
    if (total === 0) {
      return { start: 0, end: 0, total: 0 };
    }
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize + 1;
    const end = Math.min(page * this.pageSize, total);
    return { start, end, total };
  });

  readonly hasActiveFilters = computed<boolean>(() => {
    return (
      this.searchQuery().trim().length > 0 ||
      this.selectedProduct() !== 'ALL' ||
      this.selectedType() !== 'ALL' ||
      this.selectedLocation() !== 'ALL' ||
      this.selectedDate().trim().length > 0
    );
  });

  constructor() {
    effect(() => {
      const maxPage = this.totalPages();
      if (this.currentPage() > maxPage) {
        this.currentPage.set(maxPage);
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
    this.currentPage.set(1);
  }

  onProductChange(value: string): void {
    this.selectedProduct.set(value);
    this.currentPage.set(1);
  }

  onTypeChange(value: string): void {
    this.selectedType.set(value);
    this.currentPage.set(1);
  }

  onLocationChange(value: string): void {
    this.selectedLocation.set(value);
    this.currentPage.set(1);
  }

  onDateChange(value: string): void {
    this.selectedDate.set(value);
    this.currentPage.set(1);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedProduct.set('ALL');
    this.selectedType.set('ALL');
    this.selectedLocation.set('ALL');
    this.selectedDate.set('');
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    const bounded = Math.max(1, Math.min(page, this.totalPages()));
    this.currentPage.set(bounded);
  }

  previousPage(): void {
    this.goToPage(this.currentPage() - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }

  retry(): void {
    this.inventoryMovResource.reload();
  }
}
