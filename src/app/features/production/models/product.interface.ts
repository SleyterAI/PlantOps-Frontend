export interface ProductRequest{
  name: string;
  category: string;
  presentation: string;
  measureUnit: string;
  daysUsefulLife: number;
  active: boolean;
}

export interface ProductResponse{
  id: number;
  internalCode: string;
  name: string;
  category: string;
  presentation: string;
  measureUnit: string;
  daysUsefulLife: number;
  active: boolean;
}

export interface StatusRequest{
  productId: number;
  newActive: boolean;
}
