import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { AuthCookieService } from '../../../user/services/auth-cookie.service';
import { QualityInspectionRequest, QualityInspectionResponse, QualityStatus
} from '../../models/quality-inspection.interface';
import { BatchOption, InspectionSubmitEvent } from '../../models/inspection-form.interface';
import { BatchService } from '../../../production/services/batch.service';
import { TruncatePipe } from '../../../../core/pipes/truncate.pipe';

@Component({
  selector: 'app-inspection-form-modal',
  imports: [ReactiveFormsModule, TruncatePipe],
  templateUrl: './inspection-form-modal.component.html',
  styleUrl: './inspection-form-modal.component.css'
})
export class InspectionFormModalComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private readonly authCookieService = inject(AuthCookieService);
  private readonly batchService = inject(BatchService);

  readonly batchesResource = rxResource<BatchOption[], void>({
    stream: () => this.batchService.findAllWithoutQualityInspection()
  });

  readonly statusOptions = [
    QualityStatus.PENDIENTE,
    QualityStatus.APROBADO,
    QualityStatus.RETENIDO,
    QualityStatus.RECHAZADO
  ];

  inspection = input<QualityInspectionResponse | null>(null);
  save = output<InspectionSubmitEvent>();
  cancel = output<void>();

  isEditMode = computed(() => this.inspection() !== null);
  submitted = signal(false);
  selectedFile = signal<File | null>(null);
  fileError = signal<string | null>(null);

  form = this.fb.group({
    batchId: this.fb.control<number | null>(null, { validators: [Validators.required] }),
    result: this.fb.control<QualityStatus | null>(QualityStatus.PENDIENTE, {
      validators: [Validators.required]
    }),
    withheldQuantity: this.fb.nonNullable.control<number>(0, {
      validators: [Validators.required, Validators.min(0)]
    }),
    observations: this.fb.nonNullable.control<string>('')
  });

  constructor() {
    effect(() => {
      const current = this.inspection();
      const batches = this.batchesResource.value() ?? [];
      this.submitted.set(false);
      this.selectedFile.set(null);
      this.fileError.set(null);

      if (current) {
        const matchedBatch = batches.find(b => b.batchCode === current.batchCode);
        this.form.patchValue({
          batchId: matchedBatch ? matchedBatch.id : null,
          result: current.result ?? QualityStatus.PENDIENTE,
          withheldQuantity: current.withheldQuantity ?? 0,
          observations: current.observations ?? ''
        });
      } else {
        this.form.reset({
          batchId: null,
          result: QualityStatus.PENDIENTE,
          withheldQuantity: 0,
          observations: ''
        });
      }
    });
  }

  onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0] ?? null;
    this.fileError.set(null);

    if (!file) {
      this.selectedFile.set(null);
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.selectedFile.set(null);
      this.fileError.set('Selecciona un archivo de imagen válido.');
      return;
    }

    this.selectedFile.set(file);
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
    this.fileError.set(null);

    const selectedBatchId = this.form.value.batchId;
    const selectedResult = this.form.value.result;
    const file = this.selectedFile();

    if (!file) {
      this.fileError.set('La evidencia fotográfica es obligatoria.');
    }

    if (this.form.invalid || selectedBatchId == null || selectedResult == null || !file) {
      return;
    }

    const raw = this.form.getRawValue();
    const userId = Number(this.authCookieService.getUserId() ?? 0);
    const current = this.inspection();
    const trimmedObs = raw.observations.trim();

    const request: QualityInspectionRequest = {
      batchId: Number(selectedBatchId),
      userId,
      result: selectedResult,
      withheldQuantity: Number(raw.withheldQuantity ?? 0),
      file,
      ...(trimmedObs ? { observations: trimmedObs } : {})
    };

    this.save.emit({
      request,
      isEdit: current !== null,
      inspectionId: current?.id
    });
  }
}
