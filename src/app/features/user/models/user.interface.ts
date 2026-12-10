export enum Role {
  ADMIN = 'ADMIN',
  OPERARIO = 'OPERARIO',
  CALIDAD = 'CALIDAD',
}

export enum UserRole {
  ADMIN = 'ROLE_ADMIN',
  OPERARIO = 'ROLE_OPERARIO',
  CALIDAD = 'ROLE_CALIDAD',
}

export interface UserRequest {
  username: string;
  email: string;
  password: string;
}

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  role: Role;
  active: boolean;
}

export interface RoleRequest {
  role: Role;
}

export interface RolNMessageResponse {
  message: string;
  role: Role;
}

export interface MessageResponse {
  message: string;
}
