import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { BatchService } from '../../services/batch.service';
import { BatchResponse } from '../../models/batch.interface';

@Component({
  selector: 'app-batchs',
  imports: [],
  templateUrl: './batchs.component.html',
  styleUrl: './batchs.component.css',
})
export class BatchsComponent {
  private readonly batchService = inject(BatchService);

  readonly pageSize = 7;

  readonly batchesResource = rxResource({
    stream: () => this.batchService.findAll()
  });

  private readonly batches = computed<BatchResponse[]>(
    () => this.batchesResource.value() ?? []
  );

  // Búsqueda y filtros
  searchQuery = signal('');
  selectedProduct = signal<string>('ALL');
  selectedQualityStatus = signal<string>('ALL');
  selectedExpirationDate = signal<string>('');
  currentPage = signal(1);

  readonly productOptions = computed<string[]>(() => {
    const unique = new Set<string>();
    for (const item of this.batches()) {
      if (item.productName) {
        unique.add(item.productName);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly qualityStatusOptions = computed<string[]>(() => {
    const unique = new Set<string>();
    for (const item of this.batches()) {
      if (item.qualityStatus) {
        unique.add(String(item.qualityStatus));
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly filteredBatches = computed<BatchResponse[]>(() => {
    const term = this.searchQuery().trim().toLowerCase();
    const product = this.selectedProduct();
    const qualityStatus = this.selectedQualityStatus();
    const expirationDate = this.selectedExpirationDate().trim();

    return this.batches().filter((batch) => {
      if (product !== 'ALL' && batch.productName !== product) {
        return false;
      }

      if (qualityStatus !== 'ALL' && String(batch.qualityStatus) !== qualityStatus) {
        return false;
      }

      if (expirationDate && !(batch.expirationDate ?? '').startsWith(expirationDate)) {
        return false;
      }

      if (!term) {
        return true;
      }

      const haystack = [
        batch.batchCode ?? '',
        batch.productName ?? '',
        String(batch.initialQuantity ?? ''),
        batch.manufactureDate ?? '',
        batch.expirationDate ?? '',
        String(batch.qualityStatus ?? '')
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  });

  readonly totalPages = computed<number>(() => {
    const total = this.filteredBatches().length;
    return Math.max(1, Math.ceil(total / this.pageSize));
  });

  readonly paginatedBatches = computed<BatchResponse[]>(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const startIndex = (page - 1) * this.pageSize;
    return this.filteredBatches().slice(startIndex, startIndex + this.pageSize);
  });

  readonly paginationSummary = computed(() => {
    const total = this.filteredBatches().length;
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
      this.selectedQualityStatus() !== 'ALL' ||
      this.selectedExpirationDate().trim().length > 0
    );
  });

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
    this.currentPage.set(1);
  }

  onProductChange(value: string): void {
    this.selectedProduct.set(value);
    this.currentPage.set(1);
  }

  onQualityStatusChange(value: string): void {
    this.selectedQualityStatus.set(value);
    this.currentPage.set(1);
  }

  onExpirationDateChange(value: string): void {
    this.selectedExpirationDate.set(value);
    this.currentPage.set(1);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedProduct.set('ALL');
    this.selectedQualityStatus.set('ALL');
    this.selectedExpirationDate.set('');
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
