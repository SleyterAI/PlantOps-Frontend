import { Component, computed, effect, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { DetailDispatchService } from '../../services/detail-dispatch.service';
import { DetailDispatchRequest, DetailDispatchResponse, RepositionRequest } from '../../models/dispatch.interface';
import { DispatchFormModalComponent } from '../../components/dispatch-form-modal/dispatch-form-modal.component';
import { RepositionFormModalComponent } from '../../components/reposition-form-modal/reposition-form-modal.component';
import { DispatchMapComponent } from '../dispatch-map/dispatch-map.component';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';
import { SmallDatePipe } from '../../../../core/pipes/small-date.pipe';
import { TruncatePipe } from '../../../../core/pipes/truncate.pipe';
import { HttpErrorResponse } from '@angular/common/http';
import { ProcessDeliveryService } from '../../services/process-delivery.service';

@Component({
  selector: 'app-dispatch',
  imports: [ DispatchFormModalComponent, RepositionFormModalComponent, DispatchMapComponent,
    ToastComponent, SmallDatePipe, TruncatePipe ],
  templateUrl: './dispatch.component.html',
  styleUrl: './dispatch.component.css',
})
export class DispatchComponent implements OnDestroy {
  private readonly dispatchService = inject(DetailDispatchService);
  private readonly processDeliveryService = inject(ProcessDeliveryService);

  readonly pageSize = 5;

  readonly dispatchResource = rxResource<DetailDispatchResponse[], void>({
    stream: () => this.dispatchService.findAll()
  });

  // Búsqueda y filtros
  searchQuery = signal('');
  selectedOrigin = signal<string>('ALL');
  selectedDestination = signal<string>('ALL');
  selectedReplacement = signal<'ALL' | 'YES' | 'NO'>('ALL');
  selectedStatus = signal<string>('ALL');
  currentPage = signal(1);

  isFormModalOpen = signal(false);
  isRepositionModalOpen = signal(false);
  selectedDispatchForReposition = signal<DetailDispatchResponse | null>(null);
  selectedDispatchForMap = signal<DetailDispatchResponse | null>(null);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  readonly originOptions = computed<string[]>(() => {
    const items = this.dispatchResource.value() ?? [];
    const unique = new Set<string>();
    for (const item of items) {
      if (item.origin) {
        unique.add(item.origin);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly destinationOptions = computed<string[]>(() => {
    const items = this.dispatchResource.value() ?? [];
    const unique = new Set<string>();
    for (const item of items) {
      if (item.destination) {
        unique.add(item.destination);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly statusOptions = computed<string[]>(() => {
    const items = this.dispatchResource.value() ?? [];
    const unique = new Set<string>();
    for (const item of items) {
      if (item.status) {
        unique.add(String(item.status));
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly filteredDispatches = computed<DetailDispatchResponse[]>(() => {
    const items = this.dispatchResource.value() ?? [];
    const term = this.searchQuery().trim().toLowerCase();
    const origin = this.selectedOrigin();
    const destination = this.selectedDestination();
    const replacement = this.selectedReplacement();
    const status = this.selectedStatus();

    return items.filter((disp) => {
      if (origin !== 'ALL' && disp.origin !== origin) {
        return false;
      }

      if (destination !== 'ALL' && disp.destination !== destination) {
        return false;
      }

      if (replacement === 'YES' && !disp.isReplacement) {
        return false;
      }
      if (replacement === 'NO' && disp.isReplacement) {
        return false;
      }

      if (status !== 'ALL' && String(disp.status) !== status) {
        return false;
      }

      if (!term) {
        return true;
      }

      const haystack = [
        disp.dispatchCode,
        disp.product_name,
        disp.origin,
        disp.destination,
        disp.departureDate ?? '',
        disp.estimatedArrivalDate ?? '',
        String(disp.status ?? ''),
        disp.isReplacement ? 'si reposicion' : 'no'
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  });

  readonly totalPages = computed<number>(() => {
    const total = this.filteredDispatches().length;
    return Math.max(1, Math.ceil(total / this.pageSize));
  });

  readonly paginatedDispatches = computed<DetailDispatchResponse[]>(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const startIndex = (page - 1) * this.pageSize;
    return this.filteredDispatches().slice(startIndex, startIndex + this.pageSize);
  });

  readonly paginationSummary = computed(() => {
    const total = this.filteredDispatches().length;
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
      this.selectedOrigin() !== 'ALL' ||
      this.selectedDestination() !== 'ALL' ||
      this.selectedReplacement() !== 'ALL' ||
      this.selectedStatus() !== 'ALL'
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

  onOriginChange(value: string): void {
    this.selectedOrigin.set(value);
    this.currentPage.set(1);
  }

  onDestinationChange(value: string): void {
    this.selectedDestination.set(value);
    this.currentPage.set(1);
  }

  onReplacementChange(value: string): void {
    if (value === 'ALL' || value === 'YES' || value === 'NO') {
      this.selectedReplacement.set(value);
      this.currentPage.set(1);
    }
  }

  onStatusChange(value: string): void {
    this.selectedStatus.set(value);
    this.currentPage.set(1);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedOrigin.set('ALL');
    this.selectedDestination.set('ALL');
    this.selectedReplacement.set('ALL');
    this.selectedStatus.set('ALL');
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

  openCreateModal(): void {
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    this.isFormModalOpen.set(false);
  }

  openRepositionModal(disp: DetailDispatchResponse): void {
    this.selectedDispatchForReposition.set(disp);
    this.isRepositionModalOpen.set(true);
  }

  closeRepositionModal(): void {
    this.isRepositionModalOpen.set(false);
    this.selectedDispatchForReposition.set(null);
  }

  onSaveDispatch(request: DetailDispatchRequest): void {
    this.processDeliveryService.createDispatch(request).subscribe({
      next: () => {
        this.closeFormModal();
        this.dispatchResource.reload();
        this.showToast('El despacho se registró correctamente.', 'success');
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error al registrar despacho:', err);
        this.showToast(err?.error?.message || 'No se pudo registrar el despacho.', 'unsubscribe');
      }
    });
  }

  onSaveReposition(request: RepositionRequest): void {
    this.processDeliveryService.createResposition(request).subscribe({
      next: () => {
        this.closeRepositionModal();
        this.dispatchResource.reload();
        this.showToast('El despacho de reposición se registró correctamente.', 'success');
      },
      error: (err) => {
        console.error('Error al registrar despacho de reposición:', err);
        this.showToast(err?.error?.message || 'No se pudo registrar el despacho de reposición.', 'unsubscribe');
      }
    });
  }

  onViewMap(disp: DetailDispatchResponse): void {
    this.selectedDispatchForMap.set(disp);
  }

  closeMapView(): void {
    this.selectedDispatchForMap.set(null);
  }

  dismissToast(): void {
    this.toastMessage.set(null);
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
  }

  private showToast(message: string, type: ToastType): void {
    this.dismissToast();
    this.toastType.set(type);
    this.toastMessage.set(message);

    this.toastTimeout = setTimeout(() => {
      this.toastMessage.set(null);
    }, 3500);
  }

  ngOnDestroy(): void {
    this.dismissToast();
  }
}
