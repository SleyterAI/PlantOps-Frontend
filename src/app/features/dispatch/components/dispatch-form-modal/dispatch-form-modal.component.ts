import { Component, effect, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { DetailDispatchRequest } from '../../models/dispatch.interface';
import { QualityInspectionService } from '../../../quality-control/services/quality-inspection.service';
import { LocationService } from '../../services/location.service';

export interface QualityInspectionOption {
  id: number;
  batchCode: string;
  result: string;
}

export interface DestinationHqOption {
  id: number;
  name: string;
  locationCode?: string;
}

@Component({
  selector: 'app-dispatch-form-modal',
  imports: [ReactiveFormsModule],
  templateUrl: './dispatch-form-modal.component.html',
  styleUrl: './dispatch-form-modal.component.css'
})
export class DispatchFormModalComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private readonly qualityService = inject(QualityInspectionService);
  private readonly locationService = inject(LocationService);

  readonly inspectionsResource = rxResource<QualityInspectionOption[], void>({
    stream: () => this.qualityService.findAllWithoutDispatch()
  });

  readonly inspections2Resource = rxResource<QualityInspectionOption[], void>({
    stream: () => this.qualityService.findAllWithDispatch()
  });

  readonly locationsResource = rxResource<DestinationHqOption[], void>({
    stream: () => this.locationService.findAllActive()
  });

  save = output<DetailDispatchRequest>();
  cancel = output<void>();

  submitted = signal(false);

  form = this.fb.group({
    qualityInspectionId: this.fb.control<number | null>(null, {
      validators: [Validators.required]
    }),
    destinationHqId: this.fb.control<number | null>(null, {
      validators: [Validators.required]
    }),
    quantity: this.fb.control<number | null>(null, [
      Validators.required, Validators.min(1)
    ]),
    estimatedArrivalDate: this.fb.nonNullable.control<string>('', {
      validators: [Validators.required]
    })
  });

  constructor() {
    effect(() => {
      this.submitted.set(false);
      this.form.reset({
        qualityInspectionId: null,
        destinationHqId: null,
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

    const inspectionId = this.form.value.qualityInspectionId;
    const destinationId = this.form.value.destinationHqId;
    const quantity = this.form.value.quantity;

    if (this.form.invalid || inspectionId == null || destinationId == null || quantity == null) {
      return;
    }

    const raw = this.form.getRawValue();
    const request: DetailDispatchRequest = {
      qualityInspectionId: Number(inspectionId),
      destinationHqId: Number(destinationId),
      quantity: Number(raw.quantity),
      estimatedArrivalDate: raw.estimatedArrivalDate
    };

    this.save.emit(request);
  }
}
