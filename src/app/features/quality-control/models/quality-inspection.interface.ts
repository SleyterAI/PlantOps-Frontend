export enum QualityStatus{
  PENDIENTE = 'PENDIENTE',
  APROBADO = 'APROBADO',
  RETENIDO = 'RETENIDO',
  RECHAZADO = 'RECHAZADO'
}

export interface QualityInspectionRequest {
  batchId: number;
  userId: number;
  result: QualityStatus;
  withheldQuantity: number;
  observations?: string;
  file: File;
}

export interface QualityInspectionResponse {
  id: number;
  batchCode: string;
  userName: string;
  inspectionDate: string;
  result: QualityStatus;
  withheldQuantity: number;
  urlEvidence: string | null;
  observations: string | null;
  product_name: string;
}

export interface ErrorResponse {
  status: number;
  message: string;
}

export interface QualityInspectionSummaryResponse{
  id: number;
  batchCode: string;
  result: QualityStatus;
  product_name: string;
}
