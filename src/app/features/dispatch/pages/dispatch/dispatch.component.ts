import { Component, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { DetailDispatchService } from '../../services/detail-dispatch.service';
import { DetailDispatchRequest,  DetailDispatchResponse} from '../../models/dispatch.interface';
import { DispatchFormModalComponent } from '../../components/dispatch-form-modal/dispatch-form-modal.component';
import { DispatchMapComponent } from '../dispatch-map/dispatch-map.component';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';
import { SmallDatePipe } from '../../../../core/pipes/small-date.pipe';

@Component({
  selector: 'app-dispatch',
  imports: [DispatchFormModalComponent, DispatchMapComponent, ToastComponent, SmallDatePipe],
  templateUrl: './dispatch.component.html',
  styleUrl: './dispatch.component.css',
})
export class DispatchComponent implements OnDestroy {
  private readonly dispatchService = inject(DetailDispatchService);

  readonly dispatchResource = rxResource<DetailDispatchResponse[], void>({
    stream: () => this.dispatchService.findAll()
  });

  isFormModalOpen = signal(false);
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

  onSaveDispatch(request: DetailDispatchRequest): void {
    this.dispatchService.create(request).subscribe({
      next: () => {
        this.closeFormModal();
        this.dispatchResource.reload();
        this.showToast('El despacho se registró correctamente.', 'success');
      },
      error: (err) => {
        console.error('Error al registrar despacho:', err);
        this.showToast('No se pudo registrar el despacho.', 'unsubscribe');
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
