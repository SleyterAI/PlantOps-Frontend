import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators,ValidationErrors } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductService } from '../../services/product.service';
import { AuthCookieService } from '../../../user/services/auth-cookie.service';
import { ProductionOrderRequest, ProductionOrderResponse, ProductionOrderSubmitEvent } from '../../models/production-order.interface';

function getTodayLocalIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function noFutureDateValidator(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value;
  if (!value) {
    return null;
  }

  const todayIso = getTodayLocalIsoDate();
  return value > todayIso ? { futureDate: true } : null;
}

@Component({
  selector: 'app-product-order-form',
  imports: [ReactiveFormsModule],
  templateUrl: './product-order-form.component.html',
  styleUrl: './product-order-form.component.css'
})
export class ProductOrderFormComponent {
  private fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly authCookieService = inject(AuthCookieService);

  readonly productResource = rxResource({
    stream: () => this.productService.findAll()
  });

  readonly maxDate = getTodayLocalIsoDate();
  submitted = signal(false);

  order = input<ProductionOrderResponse | null>(null);
  save = output<ProductionOrderSubmitEvent>();
  cancel = output<void>();

  isEditMode = computed(() => this.order() !== null);

  form = this.fb.group({
    productId: this.fb.control<number | null>(null, {
      validators: [Validators.required]
    }),
    plannedQuantity: this.fb.nonNullable.control<number | null>(null, {
      validators: [Validators.required, Validators.min(1)]
    }),
    producedQuantity: this.fb.nonNullable.control<number | null>(null, {
      validators: [Validators.required, Validators.min(0)]
    }),
    productionDate: this.fb.nonNullable.control<string>('', {
      validators: [Validators.required, noFutureDateValidator]
    })
  });

  constructor() {
    effect(() => {
      const currentOrder = this.order();
      const products = this.productResource.value() ?? [];
      this.submitted.set(false);

      if (currentOrder) {
        const matchedProduct = products.find(p => p.name === currentOrder.product_name);
        this.form.patchValue({
          productId: matchedProduct ? matchedProduct.id : null,
          plannedQuantity: currentOrder.plannedQuantity ?? null,
          producedQuantity: currentOrder.producedQuantity ?? null,
          productionDate: currentOrder.productionDate ? currentOrder.productionDate.slice(0, 10) : ''
        });
      } else {
        this.form.reset({
          productId: null,
          plannedQuantity: null,
          producedQuantity: null,
          productionDate: getTodayLocalIsoDate()
        });
      }
    });
  }

  hasError(controlName: keyof typeof this.form.controls, errorName?: string): boolean {
    const control = this.form.controls[controlName];
    if (!control || !(control.touched || control.dirty || this.submitted())) {
      return false;
    }
    if (!errorName) {
      return control.invalid;
    }
    return control.hasError(errorName);
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();

    if (this.form.invalid || this.form.value.productId == null) {
      return;
    }

    const raw = this.form.getRawValue();
    const userId = Number(this.authCookieService.getUserId() ?? 0);
    const currentOrder = this.order();

    const request: ProductionOrderRequest = {
      product_id: Number(raw.productId),
      user_id: userId,
      plannedQuantity: Number(raw.plannedQuantity),
      producedQuantity: Number(raw.producedQuantity),
      productionDate: raw.productionDate
    };

    this.save.emit({
      request,
      isEdit: currentOrder !== null,
      orderId: currentOrder?.id
    });
  }
}
