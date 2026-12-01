import { QualityStatus } from "../../quality-control/models/quality-inspection.interface";

export interface BatchResponse{
  id: number;
  batchCode: string;
  productName: string;
  initialQuantity: number;
  manufactureDate: string;
  expirationDate: string;
  qualityStatus: QualityStatus;
}

