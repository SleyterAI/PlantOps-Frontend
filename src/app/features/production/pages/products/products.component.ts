import { Component, computed, effect, inject, OnDestroy, signal } from '@angular/core';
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

  readonly pageSize = 7;

  readonly productResource = rxResource<ProductResponse[], void>({
    stream: () => this.productService.findAll()
  });

  // Búsqueda y filtros
  searchQuery = signal('');
  selectedCategory = signal<string>('ALL');
  selectedStatus = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  currentPage = signal(1);

  isFormModalOpen = signal(false);
  editingProduct = signal<ProductResponse | null>(null);
  isSaving = signal(false);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  readonly categories = computed<string[]>(() => {
    const items = this.productResource.value() ?? [];
    const unique = new Set<string>();
    for (const item of items) {
      if (item.category) {
        unique.add(item.category);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  });

  readonly filteredProducts = computed<ProductResponse[]>(() => {
    const items = this.productResource.value() ?? [];
    const term = this.searchQuery().trim().toLowerCase();
    const category = this.selectedCategory();
    const status = this.selectedStatus();

    return items.filter((prod) => {
      if (category !== 'ALL' && prod.category !== category) {
        return false;
      }

      if (status === 'ACTIVE' && !prod.active) {
        return false;
      }
      if (status === 'INACTIVE' && prod.active) {
        return false;
      }

      if (!term) {
        return true;
      }

      const haystack = [
        prod.internalCode,
        prod.name,
        prod.category,
        prod.presentation,
        prod.measureUnit,
        String(prod.daysUsefulLife ?? '')
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  });

  readonly totalPages = computed<number>(() => {
    const total = this.filteredProducts().length;
    return Math.max(1, Math.ceil(total / this.pageSize));
  });

  readonly paginatedProducts = computed<ProductResponse[]>(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const startIndex = (page - 1) * this.pageSize;
    return this.filteredProducts().slice(startIndex, startIndex + this.pageSize);
  });

  readonly paginationSummary = computed(() => {
    const total = this.filteredProducts().length;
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
      this.selectedCategory() !== 'ALL' ||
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

  onCategoryChange(value: string): void {
    this.selectedCategory.set(value);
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
    this.selectedCategory.set('ALL');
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

  onSaveProduct({ data, id, isEdit }: { data: ProductRequest; id: number | null; isEdit: boolean }): void {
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
    };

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
        this.showToast('No se pudo actualizar el estado del producto.', 'unsubscribe');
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
