export type AuthUser = { id: string; email: string; createdAt: Date };

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
    refreshTokens: false;
  }
}
