import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { QualityInspectionService } from '../../../quality-control/services/quality-inspection.service';
import { QualityInspectionResponse } from '../../../quality-control/models/quality-inspection.interface';
import { DetailDispatchResponse, RepositionRequest } from '../../models/dispatch.interface';

export interface DestinationHqOption {
  id: number;
  name?: string;
  locationName?: string;
}

function toLocalDateTimeFuture(dateStr: string): string {
  if (!dateStr) {
    return '';
  }
  if (dateStr.includes('T')) {
    return dateStr.length === 16 ? `${dateStr}:00` : dateStr;
  }
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${dateStr}T${hh}:${mm}:00`;
}

@Component({
  selector: 'app-reposition-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './reposition-form-modal.component.html',
  styleUrl: './reposition-form-modal.component.css'
})
export class RepositionFormModalComponent {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly qualityInspectionService = inject(QualityInspectionService);

  dispatch = input<DetailDispatchResponse | null>(null);
  save = output<RepositionRequest>();
  cancel = output<void>();

  readonly inspectionsResource = rxResource<QualityInspectionResponse[], void>({
    stream: () => this.qualityInspectionService.findAllWithAvailableInventory()
  });

  readonly destinationsResource = rxResource<DestinationHqOption[], void>({
    stream: () => this.http.get<DestinationHqOption[]>(`${environment.apiUrl}/locations/active`)
  });

  submitted = signal(false);

  form = this.fb.group({
    detailDispatchId: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1)
    ]),
    qualityInspectionId: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1)
    ]),
    destinationHqId: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1)
    ]),
    quantity: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1)
    ]),
    estimatedArrivalDate: this.fb.nonNullable.control('', [Validators.required])
  });

  constructor() {
    effect(() => {
      const current = this.dispatch();
      this.submitted.set(false);
      this.form.reset({
        detailDispatchId: current?.id ?? null,
        qualityInspectionId: null,
        destinationHqId: null,
        quantity: null,
        estimatedArrivalDate: ''
      });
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
    const detailDispatchId = raw.detailDispatchId ?? this.dispatch()?.id ?? null;

    if (
      detailDispatchId == null ||
      raw.qualityInspectionId == null ||
      raw.destinationHqId == null||
      raw.quantity == null
    ) {
      return;
    }

    const payload: RepositionRequest = {
      detailDispatchId: Number(detailDispatchId),
      qualityInspectionId: Number(raw.qualityInspectionId),
      destinationHqId: Number(raw.destinationHqId),
      quantity: Number(raw.quantity),
      estimatedArrivalDate: toLocalDateTimeFuture(raw.estimatedArrivalDate)
    };

    this.save.emit(payload);
  }
}
