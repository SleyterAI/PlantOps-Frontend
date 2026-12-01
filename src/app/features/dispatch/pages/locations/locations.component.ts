import { Component, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { LocationResponse, LocationSubmitEvent } from '../../models/location.interface';
import { LocationService } from '../../services/location.service';
import { LocationFormModalComponent } from '../../components/location-form-modal/location-form-modal.component';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';

@Component({
  selector: 'app-locations',
  imports: [LocationFormModalComponent, ToastComponent],
  templateUrl: './locations.component.html',
  styleUrl: './locations.component.css',
})
export class LocationsComponent {
  private readonly locationService = inject(LocationService);

  readonly locationsResource = rxResource<LocationResponse[], void>({
    stream: () => this.locationService.findAll(),
  });

  isFormModalOpen = signal(false);
  editingLocation = signal<LocationResponse | null>(null);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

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

  private extractNumericId(code?: string): number | null {
    if (!code) {
      return null;
    }
    const match = code.match(/\d+/);
    return match ? Number(match[0]) : null;
  }

  ngOnDestroy(): void {
    this.dismissToast();
  }
}
