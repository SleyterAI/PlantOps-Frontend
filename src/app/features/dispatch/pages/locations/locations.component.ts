import { Component, computed, effect, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { LocationResponse, LocationSubmitEvent, LocationType } from '../../models/location.interface';
import { LocationService } from '../../services/location.service';
import { LocationFormModalComponent } from '../../components/location-form-modal/location-form-modal.component';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';

@Component({
  selector: 'app-locations',
  imports: [LocationFormModalComponent, ToastComponent],
  templateUrl: './locations.component.html',
  styleUrl: './locations.component.css',
})
export class LocationsComponent implements OnDestroy {
  private readonly locationService = inject(LocationService);

  readonly pageSize = 7;
  readonly locationTypes = Object.values(LocationType);

  readonly locationsResource = rxResource<LocationResponse[], void>({
    stream: () => this.locationService.findAll(),
  });

  // Búsqueda y filtros
  searchQuery = signal('');
  selectedType = signal<string>('ALL');
  selectedStatus = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  currentPage = signal(1);

  isFormModalOpen = signal(false);
  editingLocation = signal<LocationResponse | null>(null);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  readonly filteredLocations = computed<LocationResponse[]>(() => {
    const items = this.locationsResource.value() ?? [];
    const term = this.searchQuery().trim().toLowerCase();
    const typeFilter = this.selectedType();
    const statusFilter = this.selectedStatus();

    return items.filter((loc) => {
      if (typeFilter !== 'ALL' && String(loc.type) !== typeFilter) {
        return false;
      }

      if (statusFilter === 'ACTIVE' && !loc.active) {
        return false;
      }
      if (statusFilter === 'INACTIVE' && loc.active) {
        return false;
      }

      if (!term) {
        return true;
      }

      const haystack = [
        loc.locationCode,
        loc.name,
        loc.address,
        loc.responsible,
        String(loc.type ?? ''),
        String(loc.latitude ?? ''),
        String(loc.longitude ?? '')
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  });

  readonly totalPages = computed<number>(() => {
    const total = this.filteredLocations().length;
    return Math.max(1, Math.ceil(total / this.pageSize));
  });

  readonly paginatedLocations = computed<LocationResponse[]>(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const startIndex = (page - 1) * this.pageSize;
    return this.filteredLocations().slice(startIndex, startIndex + this.pageSize);
  });

  readonly paginationSummary = computed(() => {
    const total = this.filteredLocations().length;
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
      this.selectedType() !== 'ALL' ||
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

  onTypeChange(value: string): void {
    this.selectedType.set(value);
    this.currentPage.set(1);
  }

  onStatusChange(value: string): void {
    if (value === 'ACTIVE' || value === 'INACTIVE' || value === 'ALL') {
      this.selectedStatus.set(value);
      this.currentPage.set(1);
    }
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedType.set('ALL');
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
    this.editingLocation.set(null);
    this.isFormModalOpen.set(true);
  }

  onEditLocation(loc: LocationResponse): void {
    this.editingLocation.set({ ...loc });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    this.isFormModalOpen.set(false);
    this.editingLocation.set(null);
  }

  onSaveLocation({ request, isEdit, locationId }: LocationSubmitEvent): void {
    const request$ = isEdit && locationId != null
      ? this.locationService.update(locationId, request)
      : this.locationService.create(request);

    request$.subscribe({
      next: () => {
        this.closeFormModal();
        this.locationsResource.reload();
        this.showToast(
          isEdit
            ? 'La locación se actualizó correctamente.'
            : 'La locación se guardó correctamente.',
          'success'
        );
      },
      error: (err) => {
        console.error('Error al guardar locación:', err);
        this.showToast(
          isEdit
            ? 'No se pudo actualizar la locación.'
            : 'No se pudo guardar la locación.',
          'unsubscribe'
        );
      }
    });
  }

  subscription(loc: LocationResponse): void {
    if (loc.id == null) {
      this.showToast('No se pudo identificar el ID de la locación.', 'unsubscribe');
      return;
    }

    const isDeactivating = loc.active;
    const action$ = isDeactivating
      ? this.locationService.deactivate(loc.id)
      : this.locationService.activate(loc.id);

    action$.subscribe({
      next: () => {
        this.locationsResource.reload();
        this.showToast(
          isDeactivating
            ? `Locación "${loc.name}" se dio de baja correctamente.`
            : `Locación "${loc.name}" se activó correctamente.`,
          isDeactivating ? 'unsubscribe' : 'success'
        );
      },
      error: (err) => {
        console.error(
          isDeactivating ? 'Error al dar de baja locación:' : 'Error al activar locación:',
          err
        );
        this.showToast(
          isDeactivating
            ? 'No se pudo dar de baja la locación.'
            : 'No se pudo activar la locación.',
          'unsubscribe'
        );
      }
    });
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
