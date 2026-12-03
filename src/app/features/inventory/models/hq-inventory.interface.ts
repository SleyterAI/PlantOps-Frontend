export interface HqInventoryResponse{
  id: number;
  locationName: string;
  productName: string;
  availableQuantity: number;
  withheldQuantity: number;
  status: FefoStatus;
  updateDate: string;
}

export enum FefoStatus{
  VIGENTE = 'VIGENTE',
  PROXIMO_A_VENCER = 'PROXIMO_A_VENCER',
  VENCIDO = 'VENCIDO'
}
