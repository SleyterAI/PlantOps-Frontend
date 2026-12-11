import { Component, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { QualityInspectionService } from '../../services/quality-inspection.service';
import {ErrorResponse, QualityInspectionResponse,QualityStatus} from '../../models/quality-inspection.interface';
import {InspectionFormModalComponent} from '../../components/inspection-form-modal/inspection-form-modal.component';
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

  readonly inspectionsResource = rxResource<QualityInspectionResponse[], void>({
    stream: () => this.inspectionService.findAll(),
  });

  isFormModalOpen = signal(false);
  editingInspection = signal<QualityInspectionResponse | null>(null);
  previewImageUrl = signal<string | null>(null);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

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
        this.showToast(errorResponse.message , 'unsubscribe');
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
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
      this.previewImageUrl.set(null);
    }
  }

  ngOnDestroy(): void {
    this.dismissToast();
    this.clearPreviewUrl();
  }
}
