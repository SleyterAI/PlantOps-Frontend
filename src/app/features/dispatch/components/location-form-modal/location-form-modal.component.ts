import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LocationRequest,LocationResponse,LocationSubmitEvent,LocationType } from '../../models/location.interface';

@Component({
  selector: 'app-location-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './location-form-modal.component.html',
  styleUrl: './location-form-modal.component.css'
})
export class LocationFormModalComponent {
  private fb = inject(FormBuilder);

  location = input<LocationResponse | null>(null);
  save = output<LocationSubmitEvent>();
  cancel = output<void>();

  readonly locationTypes = [
    { label: 'Sede (HEADQUARTER)', value: LocationType.HEADQUARTER },
    { label: 'Almacén (WAREHOUSE)', value: LocationType.WAREHOUSE }
  ];

  isEditMode = computed(() => this.location() !== null);
  submitted = signal(false);

  form = this.fb.group({
    name: this.fb.nonNullable.control('', [Validators.required]),
    address: this.fb.nonNullable.control('', [Validators.required]),
    latitude: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(-90),
      Validators.max(90)
    ]),
    longitude: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(-180),
      Validators.max(180)
    ]),
    responsible: this.fb.nonNullable.control('', [Validators.required]),
    type: this.fb.control<LocationType | null>(null, [Validators.required])
  });

  constructor() {
    effect(() => {
      const current = this.location();
      this.submitted.set(false);

      if (current) {
        this.form.patchValue({
          name: current.name ?? '',
          address: current.address ?? '',
          latitude: current.latitude ?? null,
          longitude: current.longitude ?? null,
          responsible: current.responsible ?? '',
          type: current.type ?? null
        });
      } else {
        this.form.reset({
          name: '',
          address: '',
          latitude: null,
          longitude: null,
          responsible: '',
          type: null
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

    if (this.form.invalid || this.form.value.type == null) {
      return;
    }

    const raw = this.form.getRawValue();
    const current = this.location();

    const request: LocationRequest = {
      name: raw.name.trim(),
      address: raw.address.trim(),
      latitude: Number(raw.latitude),
      longitude: Number(raw.longitude),
      responsible: raw.responsible.trim(),
      type: raw.type!
    };

    this.save.emit({
      request,
      isEdit: current !== null,
      locationId: current?.id
    });
  }
}
