import { Component, computed, effect, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductionOrderService } from '../../services/production-order.service';
import { ProductionOrderResponse, ProductionOrderSubmitEvent } from '../../models/production-order.interface';
import { ProductOrderFormComponent } from '../../components/product-order-form/product-order-form.component';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';

@Component({
  selector: 'app-production-order',
  imports: [ProductOrderFormComponent, ToastComponent],
  templateUrl: './production-order.component.html',
  styleUrl: './production-order.component.css',
})
export class ProductionOrderComponent implements OnDestroy {
  private readonly productionOrderService = inject(ProductionOrderService);

  readonly pageSize = 7;

  readonly productionResource = rxResource<ProductionOrderResponse[], void>({
    stream: () => this.productionOrderService.getAll()
  });

  // Búsqueda y filtros
  searchQuery = signal('');
  selectedProduct = signal<string>('ALL');
  selectedOperator = signal<string>('ALL');
  selectedDate = signal<string>('');
  currentPage = signal(1);

  isOrderModalOpen = signal(false);
  editingOrder = signal<ProductionOrderResponse | null>(null);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  readonly productOptions = computed<string[]>(() => {
    const items = this.productionResource.value() ?? [];
    const unique = new Set<string>();
    for (const item of items) {
      if (item.product_name) {
        unique.add(item.product_name);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly operatorOptions = computed<string[]>(() => {
    const items = this.productionResource.value() ?? [];
    const unique = new Set<string>();
    for (const item of items) {
      if (item.user_username) {
        unique.add(item.user_username);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly filteredOrders = computed<ProductionOrderResponse[]>(() => {
    const items = this.productionResource.value() ?? [];
    const term = this.searchQuery().trim().toLowerCase();
    const product = this.selectedProduct();
    const operator = this.selectedOperator();
    const dateFilter = this.selectedDate().trim();

    return items.filter((order) => {
      if (product !== 'ALL' && order.product_name !== product) {
        return false;
      }

      if (operator !== 'ALL' && order.user_username !== operator) {
        return false;
      }

      if (dateFilter && !(order.productionDate ?? '').startsWith(dateFilter)) {
        return false;
      }

      if (!term) {
        return true;
      }

      const haystack = [
        order.orderCode,
        order.user_username,
        order.product_name,
        String(order.plannedQuantity ?? ''),
        String(order.producedQuantity ?? ''),
        order.productionDate ?? ''
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  });

  readonly totalPages = computed<number>(() => {
    const total = this.filteredOrders().length;
    return Math.max(1, Math.ceil(total / this.pageSize));
  });

  readonly paginatedOrders = computed<ProductionOrderResponse[]>(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const startIndex = (page - 1) * this.pageSize;
    return this.filteredOrders().slice(startIndex, startIndex + this.pageSize);
  });

  readonly paginationSummary = computed(() => {
    const total = this.filteredOrders().length;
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
      this.selectedOperator() !== 'ALL' ||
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

  onOperatorChange(value: string): void {
    this.selectedOperator.set(value);
    this.currentPage.set(1);
  }

  onDateChange(value: string): void {
    this.selectedDate.set(value);
    this.currentPage.set(1);
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedProduct.set('ALL');
    this.selectedOperator.set('ALL');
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
        this.showToast(err?.error?.message || 'No se pudo guardar la orden de producción.', 'unsubscribe');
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
        this.showToast(err?.error?.message || 'No se pudo eliminar la orden de producción.', 'unsubscribe');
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
