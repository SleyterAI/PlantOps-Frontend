import { QualityStatus } from "../../quality-control/models/quality-inspection.interface";

export interface DetailDispatchRequest {
  qualityInspectionId: number;
  destinationHqId: number;
  quantity: number;
  estimatedArrivalDate: string;
}

export interface DetailDispatchResponse {
  id: number;
  dispatchCode: string;
  qualityResult: QualityStatus;
  origin: string;
  destination: string;
  departureDate: string;
  estimatedArrivalDate: string;
  status: DispatchStatus;
  isReplacement: boolean;
  product_name: string;
}

export enum DispatchStatus{
  PREPARADO = 'PREPARADO',
  EN_TRANSITO = 'EN_TRANSITO',
  RECIBIDO = 'RECIBIDO',
  CON_DIFERENCIAS = 'CON_DIFERENCIAS'
}

export interface RepositionRequest {
  qualityInspectionId: number;
  destinationHqId: number;
  estimatedArrivalDate: string;
  quantity: number;
  detailDispatchId: number;
}

export interface DispatchRequest{
  dispatchId: number;
}

export interface TimeLineResponse{
  orderProductionCode: string;
  orderProductionDate: string;
  initialQuantity: number;
  qualityStatus: string;
  qualityInspectionDate: string;
  qualityInspector: string;
  availableQuantity: number;
  inventoryDate: string;
  dispatchCode: string;
  dispatchStatus: string;
  dispatchQuantity: string;
}
