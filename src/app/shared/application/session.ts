export interface User {
  id: string;
  name: string;
  roles: string[];
}
export interface Session {
  current(): Promise<User | null>;
  token(): Promise<string>;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
}
export function displayRoles(token: string): string[] {
  // Presentation hint only. RS-09 validates the signed access token on every request.
  const part = token.split('.')[1];
  const claims = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
  return Array.isArray(claims.roles)
    ? claims.roles.filter((r: unknown) => typeof r === 'string')
    : [];
}
