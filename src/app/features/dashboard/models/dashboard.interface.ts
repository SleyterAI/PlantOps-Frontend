
export interface DashboardResponse {
  kpis: KpiResponse;
  stockBySite: SiteStockResponse[];
  batches: BatchTrafficLightResponse[];
  alerts: AlertResponse[];
}

export interface KpiResponse {
  totalActiveStock: number;
  expiringBatches: number;
  retainedBatches: number;
  activeDispatches: number;
  activeAlerts: number;
}

export interface SiteStockResponse {
  locationId: number;
  locationName: string;
  availableQuantity: number;
}

export interface BatchTrafficLightResponse {
  batchId: number;
  batchCode: string;
  productName: string;
  expirationDate: string;
  daysToExpire: number;
  fefoStatus: FefoStatus;
}

export type FefoStatus =
  | 'VIGENTE'
  | 'PROXIMO_A_VENCER'
  | 'VENCIDO';

export interface AlertResponse {
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  type: string;
  message: string;
  referenceId: number;
  generatedAt: string;
}

export interface AuditLogResponse {
  id: number;
  action: string;
  entityName: string;
  entityId: number;
  username: string;
  details: string;
  createdAt: string;
}

/**
 * Representación de org.springframework.data.domain.Page
 */
export interface PageResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      sorted: boolean;
      unsorted: boolean;
      empty: boolean;
    };
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
  first: boolean;
  size: number;
  number: number;
  numberOfElements: number;
  empty: boolean;
}
