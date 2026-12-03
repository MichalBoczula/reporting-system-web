import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  CircularProgress,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AppRoutes } from './app.routes';
import { Provider } from 'react-redux';
import { session } from '@identity';
import { Shell, Brand } from './shared/presentation/portal-shell/portal-shell';
import type { User } from './shared/application/session';
import { createStore } from './app.store';
const theme = createTheme({
  palette: { primary: { main: '#205449' }, background: { default: '#f7f8f5' } },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
  components: { MuiButton: { defaultProps: { disableElevation: true } } },
});
function Workspace({ user, logout }: { user: User; logout: () => void }) {
  const [store] = useState(createStore);
  const { pathname } = useLocation();
  useEffect(() => {
    document.title =
      (pathname.startsWith('/runs') ? 'Report runs' : 'Edition library') +
      ' · Reporting System';
  }, [pathname]);
  return (
    <Provider store={store}>
      <Shell user={user} logout={logout}>
        <AppRoutes user={user} />
      </Shell>
    </Provider>
  );
}
export function App() {
  const [user, setUser] = useState<User | null>(null),
    [busy, setBusy] = useState(true),
    [error, setError] = useState('');
  useEffect(() => {
    let mounted = true;
    session
      .current()
      .then((u) => {
        if (mounted) setUser(u);
      })
      .catch((e) => {
        if (mounted) setError(e.message);
      })
      .finally(() => {
        if (mounted) setBusy(false);
      });
    return () => {
      mounted = false;
    };
  }, []);
  async function auth(action: 'signIn' | 'signOut') {
    setBusy(true);
    setError('');
    try {
      await session[action]();
      setUser(await session.current());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in is unavailable.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        {user ? (
          <>
            {error && <Alert severity="error">{error}</Alert>}
            <Workspace
              key={user.id}
              user={user}
              logout={() => void auth('signOut')}
            />
          </>
        ) : (
          <main className="signin">
            <div className="signin-frame">
              <Brand />
              <div className="signin-content">
                <h1>Board reporting</h1>
                <p>
                  Sign in to access your financial reports and presentations.
                </p>
                {error && <Alert severity="warning">{error}</Alert>}
                {busy ? (
                  <CircularProgress aria-label="Checking session" />
                ) : (
                  <Button
                    variant="contained"
                    onClick={() => void auth('signIn')}
                  >
                    Sign in with Microsoft
                  </Button>
                )}
              </div>
            </div>
          </main>
        )}
      </BrowserRouter>
    </ThemeProvider>
  );
}
