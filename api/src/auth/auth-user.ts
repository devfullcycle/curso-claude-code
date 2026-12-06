/** The authenticated user attached to the request by `JwtAuthGuard`. */
export interface AuthenticatedUser {
  id: string;
}

export interface JwtPayload {
  sub: string;
}
