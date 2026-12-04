import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import {
  ReplacementClaimRequest,
  ReplacementClaimResponse,
  ReplacementClaimUpdateRequest
} from '../../models/replacement-claim.interface';

export interface DispatchOption {
  id: number;
  dispatchCode: string;
  destination?: string;
}

export interface LocationOption {
  id: number;
  name: string;
}

export type ReplacementFormSubmit =
  | { isEdit: false; claimId?: undefined; request: ReplacementClaimRequest }
  | { isEdit: true; claimId: number; request: ReplacementClaimUpdateRequest };

@Component({
  selector: 'app-replacement-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './replacement-form-modal.component.html',
  styleUrl: './replacement-form-modal.component.css'
})
export class ReplacementFormModalComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);

  claim = input<ReplacementClaimResponse | null>(null);
  save = output<ReplacementFormSubmit>();
  cancel = output<void>();

  readonly isEdit = computed<boolean>(() => this.claim() !== null);

  readonly dispatchesResource = rxResource<DispatchOption[], void>({
    stream: () => this.http.get<DispatchOption[]>(`${environment.apiUrl}/detail-dispatch`)
  });

  readonly locationsResource = rxResource<LocationOption[], void>({
    stream: () => this.http.get<LocationOption[]>(`${environment.apiUrl}/locations/active`)
  });

  readonly statusOptions = ['PENDIENTE', 'APROBADO', 'RECHAZADO', 'COMPLETADO'];
  submitted = signal(false);

  form = this.fb.group({
    detailDispatchId: this.fb.control<number | null>(null),
    locationId: this.fb.control<number | null>(null),
    incidentType: this.fb.nonNullable.control('', [Validators.required]),
    affectedQuantity: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1)
    ]),
    status: this.fb.nonNullable.control('PENDIENTE'),
    authorizedBy: this.fb.nonNullable.control('', [Validators.required])
  });

  constructor() {
    effect(() => {
      const current = this.claim();
      this.submitted.set(false);

      const dispatchCtrl = this.form.controls.detailDispatchId;
      const locationCtrl = this.form.controls.locationId;
      const statusCtrl = this.form.controls.status;

      if (current) {
        dispatchCtrl.clearValidators();
        locationCtrl.clearValidators();
        statusCtrl.setValidators([Validators.required]);

        this.form.reset({
          detailDispatchId: null,
          locationId: null,
          incidentType: current.incidentType ?? '',
          affectedQuantity: current.affectedQuantity ?? null,
          status: current.status ?? 'PENDIENTE',
          authorizedBy: current.authorizedBy ?? ''
        });
      } else {
        dispatchCtrl.setValidators([Validators.required]);
        locationCtrl.setValidators([Validators.required]);
        statusCtrl.clearValidators();

        this.form.reset({
          detailDispatchId: null,
          locationId: null,
          incidentType: '',
          affectedQuantity: null,
          status: 'PENDIENTE',
          authorizedBy: ''
        });
      }

      dispatchCtrl.updateValueAndValidity();
      locationCtrl.updateValueAndValidity();
      statusCtrl.updateValueAndValidity();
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

    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const qty = Number(raw.affectedQuantity);
    const current = this.claim();

    if (current) {
      const updateRequest: ReplacementClaimUpdateRequest = {
        incidentType: raw.incidentType.trim(),
        affectedQuantity: qty,
        status: raw.status,
        authorizedBy: raw.authorizedBy.trim()
      };
      this.save.emit({
        isEdit: true,
        claimId: current.id,
        request: updateRequest
      });
      return;
    }

    if (raw.detailDispatchId == null || raw.locationId == null) {
      return;
    }

    const createRequest: ReplacementClaimRequest = {
      detailDispatchId: Number(raw.detailDispatchId),
      locationId: Number(raw.locationId),
      incidentType: raw.incidentType.trim(),
      affectedQuantity: qty,
      authorizedBy: raw.authorizedBy.trim()
    };

    this.save.emit({
      isEdit: false,
      request: createRequest
    });
  }
}
