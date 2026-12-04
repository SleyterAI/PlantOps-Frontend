import { Component, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ReplacementClaimService } from '../../services/replacement-claim.service';
import { ReplacementClaimResponse } from '../../models/replacement-claim.interface';
import {
  ReplacementFormModalComponent,
  ReplacementFormSubmit
} from '../../components/replacement-form-modal/replacement-form-modal.component';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';
import { SmallDatePipe } from '../../../../core/pipes/small-date.pipe';

@Component({
  selector: 'app-replacement-claim',
  imports: [ReplacementFormModalComponent, ToastComponent, SmallDatePipe],
  templateUrl: './replacement-claim.component.html',
  styleUrl: './replacement-claim.component.css',
})
export class ReplacementClaimComponent implements OnDestroy {
  private readonly replacementService = inject(ReplacementClaimService);

  readonly replacementResource = rxResource<ReplacementClaimResponse[], void>({
    stream: () => this.replacementService.findAll()
  });

  isFormModalOpen = signal(false);
  editingClaim = signal<ReplacementClaimResponse | null>(null);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  openCreateModal(): void {
    this.editingClaim.set(null);
    this.isFormModalOpen.set(true);
  }

  onEditReplacement(repl: ReplacementClaimResponse): void {
    this.editingClaim.set({ ...repl });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    this.isFormModalOpen.set(false);
    this.editingClaim.set(null);
  }

  onSaveReplacement(event: ReplacementFormSubmit): void {
    if (event.isEdit) {
      this.replacementService.update(event.claimId, event.request).subscribe({
        next: () => {
          this.closeFormModal();
          this.replacementResource.reload();
          this.showToast('El reclamo de reposición se actualizó correctamente.', 'success');
        },
        error: (err) => {
          console.error('Error al actualizar reclamo de reposición:', err);
          this.showToast(
            err?.error?.message || 'No se pudo actualizar el reclamo de reposición.',
            'unsubscribe'
          );
        }
      });
      return;
    }

    this.replacementService.create(event.request).subscribe({
      next: () => {
        this.closeFormModal();
        this.replacementResource.reload();
        this.showToast('El reclamo de reposición se registró correctamente.', 'success');
      },
      error: (err) => {
        console.error('Error al registrar reclamo de reposición:', err);
        this.showToast(
          err?.error?.message || 'No se pudo registrar el reclamo de reposición.',
          'unsubscribe'
        );
      }
    });
  }

  delete(repl: ReplacementClaimResponse): void {
    this.replacementService.delete(repl.id).subscribe({
      next: () => {
        this.replacementResource.reload();
        this.showToast(`Reclamo "${repl.claimCode}" eliminado correctamente.`, 'unsubscribe');
      },
      error: (err) => {
        console.error('Error al eliminar reclamo de reposición:', err);
        this.showToast(
          err?.error?.message || 'No se pudo eliminar el reclamo de reposición.',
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
