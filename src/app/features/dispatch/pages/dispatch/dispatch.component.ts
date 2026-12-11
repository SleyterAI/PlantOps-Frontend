import { Component, inject, OnDestroy, signal } from '@angular/core';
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

@Component({
  selector: 'app-dispatch',
  imports: [ DispatchFormModalComponent, RepositionFormModalComponent, DispatchMapComponent,
    ToastComponent, SmallDatePipe, TruncatePipe ],
  templateUrl: './dispatch.component.html',
  styleUrl: './dispatch.component.css',
})
export class DispatchComponent implements OnDestroy {
  private readonly dispatchService = inject(DetailDispatchService);

  readonly dispatchResource = rxResource<DetailDispatchResponse[], void>({
    stream: () => this.dispatchService.findAll()
  });

  isFormModalOpen = signal(false);
  isRepositionModalOpen = signal(false);
  selectedDispatchForReposition = signal<DetailDispatchResponse | null>(null);
  selectedDispatchForMap = signal<DetailDispatchResponse | null>(null);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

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
    this.dispatchService.createDispatch(request).subscribe({
      next: () => {
        this.closeFormModal();
        this.dispatchResource.reload();
        this.showToast('El despacho se registró correctamente.', 'success');
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error al registrar despacho:', err);
        this.showToast(err?.error?.message ||'No se pudo registrar el despacho.', 'unsubscribe');
      }
    });
  }

  onSaveReposition(request: RepositionRequest): void {
    this.dispatchService.createResposition(request).subscribe({
      next: () => {
        this.closeRepositionModal();
        this.dispatchResource.reload();
        this.showToast('El despacho de reposición se registró correctamente.', 'success');
      },
      error: (err) => {
        console.error('Error al registrar despacho de reposición:', err);
        this.showToast(err?.error?.message ||'No se pudo registrar el despacho de reposición.', 'unsubscribe');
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
