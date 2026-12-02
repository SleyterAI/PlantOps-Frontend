export interface ProductionOrderRequest {
  product_id: number;
  user_id: number;
  plannedQuantity: number;
  producedQuantity: number;
  productionDate: string;
}

export interface ProductionOrderResponse {
  id: number;
  product_name: string;
  user_username: string;
  orderCode: string;
  plannedQuantity: number;
  producedQuantity: number;
  productionDate: string;
}

export interface ProductionOrderSubmitEvent {
  request: ProductionOrderRequest;
  isEdit: boolean;
  orderId?: number;
}
