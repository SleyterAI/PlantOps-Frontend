import { QualityInspectionRequest } from "./quality-inspection.interface";

export interface BatchOption {
  id: number;
  batchCode: string;
}

export interface InspectionSubmitEvent {
  request: QualityInspectionRequest;
  isEdit: boolean;
  inspectionId?: number;
}
