import { Component, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductService } from '../../services/product.service';
import { ProductRequest, ProductResponse, StatusRequest } from '../../models/product.interface';
import { ProductFormModalComponent } from '../../components/product-form-modal/product-form-modal.component';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';

@Component({
  selector: 'app-products',
  imports: [ProductFormModalComponent, ToastComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent implements OnDestroy {
  private readonly productService = inject(ProductService);

  readonly productResource = rxResource({
    stream: () => this.productService.findAll()
  });

  isFormModalOpen = signal(false);
  editingProduct = signal<ProductResponse | null>(null);
  isSaving = signal(false);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  openCreateModal(): void {
    this.editingProduct.set(null);
    this.isFormModalOpen.set(true);
  }

  onEditProduct(prod: ProductResponse): void {
    this.editingProduct.set({ ...prod });
    this.isFormModalOpen.set(true);
  }

  closeFormModal(): void {
    this.isFormModalOpen.set(false);
    this.editingProduct.set(null);
    this.isSaving.set(false);
  }


  onSaveProduct({data, id, isEdit}: {data: ProductRequest; id: number | null; isEdit: boolean;}): void {
    this.isSaving.set(true);

    const request$ = isEdit && id !== null
      ? this.productService.update(id, data)
      : this.productService.create(data);

    request$.subscribe({
      next: () => {
        this.closeFormModal();
        this.productResource.reload();

        this.showToast(
          isEdit ? 'El producto se actualizó correctamente.'
            : 'El producto se guardó correctamente.',
          'success'
        );
      },
      error: (err) => {
        this.isSaving.set(false);

        console.error('Error al guardar producto:', err);

        this.showToast(
          'No se pudo guardar el producto. Verifica los datos.',
          'unsubscribe'
        );
      }
    });
  }


  unsubscribeProduct(prod: ProductResponse): void {
    const newActive = !prod.active;
    const productId = prod.id;

    const request: StatusRequest = {
      productId,
      newActive
    }

    this.productService.updateStatus(request).subscribe({
      next: () => {
        this.productResource.reload();
        const message = newActive
        ? `Producto "${prod.name}" activado correctamente.`
        : `Producto "${prod.name}" se dio de baja correctamente.`;

      this.showToast(message, 'unsubscribe');
      },
      error: (err) => {
        console.error('Error al actualizar estado del producto:', err);
        this.showToast('No se pudo actualizar el estado del producto.','unsubscribe'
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
