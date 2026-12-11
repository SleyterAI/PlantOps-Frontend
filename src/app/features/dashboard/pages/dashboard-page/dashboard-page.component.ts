import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { DashboardService } from '../../services/dashboard.service';
import { AlertResponse, AuditLogResponse, BatchTrafficLightResponse, DashboardResponse,
        KpiResponse, PageResponse, SiteStockResponse} from '../../models/dashboard.interface';
import { KpiCardsComponent } from '../../components/kpi-cards/kpi-cards.component';
import { StockBySiteComponent } from '../../components/stock-by-site/stock-by-site.component';
import { BatchTrafficLightComponent } from '../../components/batch-traffic-light/batch-traffic-light.component';
import { AlertsPanelComponent } from '../../components/alerts-panel/alerts-panel.component';
import {AuditFilterParams,AuditTableComponent} from '../../components/audit-table/audit-table.component';
import { ToastComponent, ToastType } from '../../../../components/toast/toast.component';

function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

@Component({
  selector: 'app-dashboard-page',
  imports: [ KpiCardsComponent,StockBySiteComponent, BatchTrafficLightComponent,AlertsPanelComponent,
             AuditTableComponent,ToastComponent],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css'
})
export class DashboardPageComponent implements OnDestroy {
  private readonly dashboardService = inject(DashboardService);

  private readonly todayDate = formatIsoDate(new Date());
  private readonly sevenDaysAgoDate = formatIsoDate(
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  );

  readonly dashboardResource = rxResource<DashboardResponse, void>({
    stream: () => this.dashboardService.getDashboard()
  });

  readonly auditFilter = signal<AuditFilterParams>({
    from: toStartOfDayIso(this.sevenDaysAgoDate),
    to: toEndOfDayIso(this.todayDate),
    page: 0,
    size: 10,
    sort: 'createdAt,desc'
  });

  readonly auditResource = rxResource<PageResponse<AuditLogResponse>, AuditFilterParams>({
    params: () => this.auditFilter(),
    stream: ({ params }) =>
      this.dashboardService.getAudit(
        params.from,
        params.to,
        params.page,
        params.size,
        params.sort
      )
  });

  readonly kpis = computed<KpiResponse | null>(
    () => this.dashboardResource.value()?.kpis ?? null
  );

  readonly stockBySite = computed<SiteStockResponse[]>(
    () => this.dashboardResource.value()?.stockBySite ?? []
  );

  readonly batches = computed<BatchTrafficLightResponse[]>(
    () => this.dashboardResource.value()?.batches ?? []
  );

  readonly alerts = computed<AlertResponse[]>(
    () => this.dashboardResource.value()?.alerts ?? []
  );

  readonly isExportingPdf = signal(false);
  readonly isExportingExcel = signal(false);

  toastMessage = signal<string | null>(null);
  toastType = signal<ToastType>('success');
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  refreshAll(): void {
    this.dashboardResource.reload();
    this.auditResource.reload();
  }

  onAuditFilterChange(params: AuditFilterParams): void {
    this.auditFilter.set({
      ...params,
      from: toStartOfDayIso(params.from),
      to: toEndOfDayIso(params.to)
    });
  }

  onExportPdf(): void {
    if (this.isExportingPdf()) {
      return;
    }
    this.isExportingPdf.set(true);

    this.dashboardService.exportPdf().subscribe({
      next: (blob) => {
        this.triggerDownload(blob, `plantops-dashboard-${this.todayDate}.pdf`);
        this.isExportingPdf.set(false);
        this.showToast('Reporte PDF descargado correctamente.', 'success');
      },
      error: (err) => {
        console.error('Error al exportar PDF:', err);
        this.isExportingPdf.set(false);
        this.showToast(err?.error?.message ||'No se pudo descargar el reporte en PDF.', 'unsubscribe');
      }
    });
  }

  onExportExcel(): void {
    if (this.isExportingExcel()) {
      return;
    }
    this.isExportingExcel.set(true);

    this.dashboardService.exportExcel().subscribe({
      next: (blob) => {
        this.triggerDownload(blob, `plantops-dashboard-${this.todayDate}.xlsx`);
        this.isExportingExcel.set(false);
        this.showToast('Reporte Excel descargado correctamente.', 'success');
      },
      error: (err) => {
        console.error('Error al exportar Excel:', err);
        this.isExportingExcel.set(false);
        this.showToast(err?.error?.message ||'No se pudo descargar el reporte en Excel.', 'unsubscribe');
      }
    });
  }

  private triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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

function toStartOfDayIso(dateStr: string): string {
  if (!dateStr) {
    return '';
  }
  return dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`;
}

function toEndOfDayIso(dateStr: string): string {
  if (!dateStr) {
    return '';
  }
  return dateStr.includes('T') ? dateStr : `${dateStr}T23:59:59`;
}
