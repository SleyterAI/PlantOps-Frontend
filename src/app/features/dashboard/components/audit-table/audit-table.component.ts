import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuditLogResponse, PageResponse } from '../../models/dashboard.interface';
import { SmallDatePipe } from '../../../../core/pipes/small-date.pipe';

export interface AuditFilterParams {
  from: string;
  to: string;
  page: number;
  size: number;
  sort: string;
}

@Component({
  selector: 'app-audit-table',
  imports: [ReactiveFormsModule, SmallDatePipe],
  templateUrl: './audit-table.component.html',
  styleUrl: './audit-table.component.css'
})
export class AuditTableComponent {
  private fb = inject(FormBuilder);

  pageData = input<PageResponse<AuditLogResponse> | null>(null);
  filter = input.required<AuditFilterParams>();
  isLoading = input<boolean>(false);
  error = input<unknown>(null);

  filterChange = output<AuditFilterParams>();
  reloadRequested = output<void>();

  rangeForm = this.fb.group({
    from: this.fb.nonNullable.control(''),
    to: this.fb.nonNullable.control('')
  });

  constructor() {
    effect(() => {
      const current = this.filter();
      this.rangeForm.patchValue(
        {
          from: current.from ? current.from.slice(0, 10) : '',
          to: current.to ? current.to.slice(0, 10) : ''
        },
        { emitEvent: false }
      );
    });
  }

  applyRange(): void {
    const raw = this.rangeForm.getRawValue();
    const current = this.filter();
    this.filterChange.emit({
      ...current,
      from: raw.from,
      to: raw.to,
      page: 0
    });
  }

  goToPage(nextPage: number): void {
    const data = this.pageData();
    if (nextPage < 0) {
      return;
    }
    if (data && nextPage >= data.totalPages && data.totalPages > 0) {
      return;
    }
    this.filterChange.emit({
      ...this.filter(),
      page: nextPage
    });
  }
}
