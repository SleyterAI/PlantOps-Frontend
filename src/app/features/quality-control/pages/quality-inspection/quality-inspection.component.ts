import { Component, computed, effect, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { QualityInspectionService } from '../../services/quality-inspection.service';
import { ErrorResponse, QualityInspectionResponse, QualityStatus } from '../../models/quality-inspection.interface';
import { InspectionFormModalComponent } from '../../components/inspection-form-modal/inspection-form-modal.component';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';
import { InspectionSubmitEvent } from '../../models/inspection-form.interface';
import { HttpErrorResponse } from '@angular/common/http';
import { TruncatePipe } from '../../../../core/pipes/truncate.pipe';

@Component({
  selector: 'app-quality-inspection',
  imports: [InspectionFormModalComponent, ToastComponent, TruncatePipe],
  templateUrl: './quality-inspection.component.html',
  styleUrl: './quality-inspection.component.css',
})
export class QualityInspectionComponent implements OnDestroy {
  private readonly inspectionService = inject(QualityInspectionService);

  readonly pageSize = 6;
  readonly resultOptions = Object.values(QualityStatus);

  readonly inspectionsResource = rxResource<QualityInspectionResponse[], void>({
    stream: () => this.inspectionService.findAll(),
  });

  // Búsqueda y filtros
  searchQuery = signal('');
  selectedProduct = signal<string>('ALL');
  selectedResult = signal<string>('ALL');
  selectedDate = signal<string>('');
  currentPage = signal(1);

  isFormModalOpen = signal(false);
  editingInspection = signal<QualityInspectionResponse | null>(null);
  previewImageUrl = signal<string | null>(null);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  readonly productOptions = computed<string[]>(() => {
    const items = this.inspectionsResource.value() ?? [];
    const unique = new Set<string>();
    for (const item of items) {
      if (item.product_name) {
        unique.add(item.product_name);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly filteredInspections = computed<QualityInspectionResponse[]>(() => {
    const items = this.inspectionsResource.value() ?? [];
    const term = this.searchQuery().trim().toLowerCase();
    const product = this.selectedProduct();
    const result = this.selectedResult();
    const dateFilter = this.selectedDate().trim();

    return items.filter((insp) => {
      if (product !== 'ALL' && insp.product_name !== product) {
        return false;
      }

      if (result !== 'ALL' && String(insp.result) !== result) {
        return false;
      }

      if (dateFilter && !(insp.inspectionDate ?? '').startsWith(dateFilter)) {
        return false;
      }

      if (!term) {
        return true;
      }

      const haystack = [
        String(insp.id ?? ''),
        insp.userName ?? '',
        insp.batchCode ?? '',
        insp.product_name ?? '',
        String(insp.withheldQuantity ?? ''),
        insp.observations ?? '',
        insp.inspectionDate ?? '',
        String(insp.result ?? '')
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  });

  readonly totalPages = computed<number>(() => {
    const total = this.filteredInspections().length;
    return Math.max(1, Math.ceil(total / this.pageSize));
  });

  readonly paginatedInspections = computed<QualityInspectionResponse[]>(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const startIndex = (page - 1) * this.pageSize;
    return this.filteredInspections().slice(startIndex, startIndex + this.pageSize);
  });

  readonly paginationSummary = computed(() => {
    const total = this.filteredInspections().length;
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
      this.selectedResult() !== 'ALL' ||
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

  onResultChange(value: string): void {
    this.selectedResult.set(value);
    this.currentPage.set(1);
  }

  onDateChange(value: string): void {
    this.selectedDate.set(value);
    this.currentPage.set(1);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedProduct.set('ALL');
    this.selectedResult.set('ALL');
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

  openCreateModal(): void {
    this.editingInspection.set(null);
    this.isFormModalOpen.set(true);
  }

  onEditInspection(insp: QualityInspectionResponse): void {
    this.editingInspection.set({ ...insp });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    this.isFormModalOpen.set(false);
    this.editingInspection.set(null);
  }

  onSaveInspection({ request, isEdit }: InspectionSubmitEvent): void {
    this.inspectionService.create(request).subscribe({
      next: () => {
        this.closeFormModal();
        this.inspectionsResource.reload();
        this.showToast(
          isEdit
            ? 'La inspección de calidad se actualizó correctamente.'
            : 'La inspección de calidad se registró correctamente.',
          'success'
        );
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error al guardar inspección de calidad:', err);
        const errorResponse = err.error as ErrorResponse;
        this.showToast(errorResponse?.message || 'No se pudo guardar la inspección de calidad.', 'unsubscribe');
      }
    });
  }

  onDelete(insp: QualityInspectionResponse): void {
    this.inspectionService.delete(insp.id).subscribe({
      next: () => {
        this.inspectionsResource.reload();
        this.showToast(`Inspección del lote "${insp.batchCode}" eliminada.`, 'unsubscribe');
      },
      error: (err) => {
        console.error('Error al eliminar inspección:', err);
        this.showToast('No se pudo eliminar la inspección de calidad.', 'unsubscribe');
      }
    });
  }

  onViewEvidence(insp: QualityInspectionResponse): void {
    const rawBase64 = insp.urlEvidence?.trim();

    if (!rawBase64) {
      this.showToast('No hay evidencia fotográfica disponible.', 'unsubscribe');
      return;
    }

    if (rawBase64.startsWith('data:image/')) {
      this.previewImageUrl.set(rawBase64);
      return;
    }

    const mimeType = rawBase64.startsWith('iVBORw0KGgo')
      ? 'image/png'
      : rawBase64.startsWith('R0lGOD')
        ? 'image/gif'
        : rawBase64.startsWith('UklGR')
          ? 'image/webp'
          : 'image/jpeg';

    this.previewImageUrl.set(`data:${mimeType};base64,${rawBase64}`);
  }

  closeEvidenceModal(): void {
    this.previewImageUrl.set(null);
  }

  getResultClass(result: QualityStatus): string {
    switch (result) {
      case QualityStatus.APROBADO:
        return 'status-badge--approved';
      case QualityStatus.RECHAZADO:
        return 'status-badge--rejected';
      case QualityStatus.RETENIDO:
        return 'status-badge--hold';
      default:
        return 'status-badge--pending';
    }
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

  private clearPreviewUrl(): void {
    const currentUrl = this.previewImageUrl();
    if (currentUrl && currentUrl.startsWith('blob:')) {
      URL.revokeObjectURL(currentUrl);
    }
    this.previewImageUrl.set(null);
  }

  ngOnDestroy(): void {
    this.dismissToast();
    this.clearPreviewUrl();
  }
}
