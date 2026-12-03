import {
  PublicClientApplication,
  InteractionRequiredAuthError,
} from '@azure/msal-browser';
import type { Session } from '../application/session';
import { displayRoles } from '../application/session';
async function connect() {
  const response = await fetch('/config.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('The portal configuration is unavailable.');
  const config = await response.json();
  if (!config.tenantId || !config.clientId || !config.apiScope)
    throw new Error(
      'Microsoft sign-in has not been configured for this portal.',
    );
  const app = new PublicClientApplication({
    auth: {
      clientId: config.clientId,
      authority: 'https://login.microsoftonline.com/' + config.tenantId,
      redirectUri: location.origin + '/',
      postLogoutRedirectUri: location.origin + '/',
    },
    cache: { cacheLocation: 'sessionStorage' },
  });
  await app.initialize();
  const result = await app.handleRedirectPromise();
  const accounts = app.getAllAccounts();
  const account =
    result?.account ??
    app.getActiveAccount() ??
    (accounts.length === 1 ? accounts[0] : null);
  if (account) app.setActiveAccount(account);
  return { app, scopes: [String(config.apiScope)] };
}
let pending: ReturnType<typeof connect> | undefined;
function client() {
  return (pending ??= connect().catch((e) => {
    pending = undefined;
    throw e;
  }));
}
export const session: Session = {
  async current() {
    const { app } = await client();
    const a = app.getActiveAccount();
    if (!a) return null;
    return {
      id: a.homeAccountId,
      name: a.name ?? a.username,
      roles: displayRoles(await session.token()),
    };
  },
  async token() {
    const { app, scopes } = await client();
    const account = app.getActiveAccount();
    if (!account) throw new Error('Please sign in again.');
    try {
      return (await app.acquireTokenSilent({ scopes, account })).accessToken;
    } catch (e) {
      if (e instanceof InteractionRequiredAuthError) {
        await app.acquireTokenRedirect({ scopes, account });
      }
      throw e;
    }
  },
  async signIn() {
    const { app, scopes } = await client();
    await app.loginRedirect({ scopes, prompt: 'select_account' });
  },
  async signOut() {
    const { app } = await client();
    await app.logoutRedirect({ account: app.getActiveAccount() });
  },
};
