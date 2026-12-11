import { Component, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductionOrderService } from '../../services/production-order.service';
import { ProductionOrderResponse } from '../../models/production-order.interface';
import { ProductOrderFormComponent } from '../../components/product-order-form/product-order-form.component';
import { ProductionOrderSubmitEvent } from '../../models/production-order.interface';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';

@Component({
  selector: 'app-production-order',
  imports: [ProductOrderFormComponent, ToastComponent],
  templateUrl: './production-order.component.html',
  styleUrl: './production-order.component.css',
})
export class ProductionOrderComponent implements OnDestroy {
  private readonly productionOrderService = inject(ProductionOrderService);

  readonly productionResource = rxResource({
    stream: () => this.productionOrderService.getAll()
  });

  isOrderModalOpen = signal(false);
  editingOrder = signal<ProductionOrderResponse | null>(null);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  openCreateOrderModal(): void {
    this.editingOrder.set(null);
    this.isOrderModalOpen.set(true);
  }

  onEditProductOrder(order: ProductionOrderResponse): void {
    this.editingOrder.set({ ...order });
    this.isOrderModalOpen.set(true);
  }

  closeOrderModal(): void {
    this.isOrderModalOpen.set(false);
    this.editingOrder.set(null);
  }

  onSaveOrder({ request, isEdit, orderId }: ProductionOrderSubmitEvent): void {
    const request$ = isEdit && orderId != null
      ? this.productionOrderService.update(orderId, request)
      : this.productionOrderService.create(request);

    request$.subscribe({
      next: () => {
        this.closeOrderModal();
        this.productionResource.reload();
        this.showToast(
          isEdit
            ? 'La orden de producción se actualizó correctamente.'
            : 'La orden de producción se guardó correctamente.',
          'success'
        );
      },
      error: (err) => {
        console.error('Error al guardar orden de producción:', err);
        this.showToast(err?.error?.message ||'No se pudo guardar la orden de producción.', 'unsubscribe');
      }
    });
  }

  onCancelProductOrder(order: ProductionOrderResponse): void {
    this.productionOrderService.delete(order.id).subscribe({
      next: () => {
        this.productionResource.reload();
        this.showToast(`Orden "${order.orderCode}" eliminada correctamente.`, 'unsubscribe');
      },
      error: (err) => {
        console.error('Error al eliminar orden de producción:', err);
        this.showToast(err?.error?.message ||'No se pudo eliminar la orden de producción.', 'unsubscribe');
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
