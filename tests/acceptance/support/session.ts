import type { Session } from '../../../src/app/shared/application/session';
interface Fixture {
  user: { id: string; name: string; roles: string[] } | null;
  token: string;
}
async function fixture(): Promise<Fixture> {
  const r = await fetch('/__test/session');
  if (!r.ok) throw new Error('Test session unavailable');
  return r.json();
}
export const session: Session = {
  async current() {
    return (await fixture()).user;
  },
  async token() {
    return (await fixture()).token;
  },
  async signIn() {
    await fetch('/__test/sign-in', { method: 'POST' });
  },
  async signOut() {
    await fetch('/__test/sign-out', { method: 'POST' });
  },
};
