export interface LocationRequest{
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  responsible: string;
  type: LocationType;
}

export interface LocationResponse{
  id: number;
  locationCode: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  responsible: string;
  type: LocationType;
  active: boolean;
}

export enum LocationType{
  HEADQUARTER = 'HEADQUARTER',
  WAREHOUSE = 'WAREHOUSE'
}

export interface LocationSubmitEvent {
  request: LocationRequest;
  isEdit: boolean;
  locationId?: number;
}

export interface LocationCoordItem {
  name: string;
  latitude?: number;
  longitude?: number;
}
