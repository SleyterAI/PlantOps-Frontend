export interface InventoryMovementResponse{
  id: number;
  username: string;
  productName: string;
  origin: string;
  destination: string;
  type: MovementType;
  quantity: number;
  date: string;
}

export enum MovementType{
  ENTRADA = 'ENTRADA',
  SALIDA = 'SALIDA'
}

