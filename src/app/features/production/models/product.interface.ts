export interface ProductRequest{
  name: string;
  category: string;
  presentation: string;
  measureUnit: string;
  daysUsefulLife: string;
  active: Boolean;
}

export interface ProductResponse{
  id: number;
  internalCode: string;
  name: string;
  category: string;
  presentation: string;
  measureUnit: string;
  daysUsefulLife: string;
  active: Boolean;
}
