export interface ReplacementClaimRequest {
  detailDispatchId: number;
  locationId: number;
  incidentType: string;
  affectedQuantity: number;
  authorizedBy: string;
}

export interface ReplacementClaimResponse {
  id: number;
  claimCode: string;
  dispatchCode: string;
  locationName: string;
  incidentType: string;
  affectedQuantity: number;
  status: string;
  authorizedBy: string;
  authorizationDate: string;
}

export interface ReplacementClaimUpdateRequest {
  incidentType: string;
  affectedQuantity: number;
  status: string;
  authorizedBy: string;
}
