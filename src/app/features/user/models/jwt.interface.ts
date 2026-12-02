export interface JwtPayload {
  userId: number;
  sub: string;
  role: 'ROLE_OPERARIO' | 'ROLE_ADMIN' | 'ROLE_CALIDAD';
  exp: number;
}
