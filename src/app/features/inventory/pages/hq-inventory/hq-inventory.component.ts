import { Component, computed, effect, inject, signal } from '@angular/core';
import { HqInventoryService } from '../../services/hq-inventory.service';
import { rxResource } from '@angular/core/rxjs-interop';
import { FefoStatus, HqInventoryResponse } from '../../models/hq-inventory.interface'; // <-- ajusta la ruta si hace falta

@Component({
  selector: 'app-hq-inventory',
  imports: [],
  templateUrl: './hq-inventory.component.html',
  styleUrl: './hq-inventory.component.css',
})
export class HqInventoryComponent {
  private readonly hqInventoryService = inject(HqInventoryService);

  readonly pageSize = 7;
  readonly FefoStatus = FefoStatus;
  readonly fefoStatusOptions = Object.values(FefoStatus);

  readonly hqInventoryResource = rxResource<HqInventoryResponse[], void>({
    stream: () => this.hqInventoryService.findAll()
  });

  // Búsqueda y filtros
  searchQuery = signal('');
  selectedLocation = signal<string>('ALL');
  selectedFefoStatus = signal<string>('ALL');
  selectedUpdateDate = signal<string>('');
  currentPage = signal(1);

  readonly locationOptions = computed<string[]>(() => {
    const items = this.hqInventoryResource.value() ?? [];
    const unique = new Set<string>();
    for (const item of items) {
      if (item.locationName) {
        unique.add(item.locationName);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly filteredInventory = computed<HqInventoryResponse[]>(() => {
    const items = this.hqInventoryResource.value() ?? [];
    const term = this.searchQuery().trim().toLowerCase();
    const location = this.selectedLocation();
    const fefoStatus = this.selectedFefoStatus();
    const updateDate = this.selectedUpdateDate().trim();

    return items.filter((hq) => {
      if (location !== 'ALL' && hq.locationName !== location) {
        return false;
      }

      if (fefoStatus !== 'ALL' && String(hq.status) !== fefoStatus) {
        return false;
      }

      if (updateDate && !(hq.updateDate ?? '').startsWith(updateDate)) {
        return false;
      }

      if (!term) {
        return true;
      }

      const haystack = [
        hq.locationName ?? '',
        hq.productName ?? '',
        String(hq.availableQuantity ?? ''),
        String(hq.withheldQuantity ?? ''),
        String(hq.status ?? ''),
        hq.updateDate ?? ''
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  });

  readonly totalPages = computed<number>(() => {
    const total = this.filteredInventory().length;
    return Math.max(1, Math.ceil(total / this.pageSize));
  });

  readonly paginatedInventory = computed<HqInventoryResponse[]>(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const startIndex = (page - 1) * this.pageSize;
    return this.filteredInventory().slice(startIndex, startIndex + this.pageSize);
  });

  readonly paginationSummary = computed(() => {
    const total = this.filteredInventory().length;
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
      this.selectedLocation() !== 'ALL' ||
      this.selectedFefoStatus() !== 'ALL' ||
      this.selectedUpdateDate().trim().length > 0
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

  onLocationChange(value: string): void {
    this.selectedLocation.set(value);
    this.currentPage.set(1);
  }

  onFefoStatusChange(value: string): void {
    this.selectedFefoStatus.set(value);
    this.currentPage.set(1);
  }

  onUpdateDateChange(value: string): void {
    this.selectedUpdateDate.set(value);
    this.currentPage.set(1);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedLocation.set('ALL');
    this.selectedFefoStatus.set('ALL');
    this.selectedUpdateDate.set('');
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
}
