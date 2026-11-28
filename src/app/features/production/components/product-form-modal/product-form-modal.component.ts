
import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductRequest, ProductResponse } from '../../models/product.interface';

@Component({
  selector: 'app-product-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './product-form-modal.component.html',
  styleUrl: './product-form-modal.component.css',
})
export class ProductFormModalComponent {
  private readonly fb = inject(FormBuilder);

  readonly product = input<ProductResponse | null>(null);

  readonly save = output<{
    data: ProductRequest;
    id: number | null;
    isEdit: boolean;
  }>();

  readonly cancel = output<void>();

  isEditMode = () => this.product() !== null;

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    category: ['', Validators.required],
    presentation: ['', Validators.required],
    measureUnit: ['', Validators.required],
    daysUsefulLife: [0, [
      Validators.required,
      Validators.min(1)
    ]],
    active: [true]
  });

  constructor() {
    effect(() => {
      const current = this.product();

      if (current) {
        this.form.patchValue({
          name: current.name ?? '',
          category: current.category ?? '',
          presentation: current.presentation ?? '',
          measureUnit: current.measureUnit ?? '',
          daysUsefulLife: current.daysUsefulLife ?? 0,
          active: current.active
        });
      } else {
        this.form.reset({
          name: '',
          category: '',
          presentation: '',
          measureUnit: '',
          daysUsefulLife: 0,
          active: true
        });
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const current = this.product();
    const values = this.form.getRawValue();

    const payload: ProductRequest = {
      name: values.name.trim(),
      category: values.category.trim(),
      presentation: values.presentation.trim(),
      measureUnit: values.measureUnit.trim(),
      daysUsefulLife: values.daysUsefulLife,
      active: values.active
    };

    this.save.emit({
      data: payload,
      id: current?.id ?? null,
      isEdit: current !== null
    });
  }
}

