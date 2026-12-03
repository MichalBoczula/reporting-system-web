import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Button, IconButton } from '@mui/material';
import LibraryBooksOutlined from '@mui/icons-material/LibraryBooksOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import MenuOutlined from '@mui/icons-material/MenuOutlined';
import { type User } from '../../application/session';
export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>Reporting System</span>
    </div>
  );
}
export function Shell({
  user,
  logout,
  children,
}: {
  user: User;
  logout: () => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const operator = user.roles.includes('Reports.Generate'),
    reader = user.roles.includes('Reports.Read');
  return (
    <div className="frame">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <Brand />
        <nav aria-label="Workspace">
          {reader && (
            <NavLink to="/editions" onClick={() => setOpen(false)}>
              <LibraryBooksOutlined />
              Edition library
            </NavLink>
          )}
          {operator && (
            <NavLink to="/runs" onClick={() => setOpen(false)}>
              <AccountTreeOutlined />
              Report runs
            </NavLink>
          )}
        </nav>
        <div className="profile">
          <div className="avatar">{user.name[0]?.toUpperCase()}</div>
          <div>
            <strong>{user.name}</strong>
            <small>
              {operator
                ? 'Report operator'
                : reader
                  ? 'Board reader'
                  : 'Signed in'}
            </small>
          </div>
          <IconButton aria-label="Sign out" onClick={logout}>
            <LogoutOutlined />
          </IconButton>
        </div>
      </aside>
      {open && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <main id="content">
        <div className="topline">
          <Button
            className="mobile-menu"
            onClick={() => setOpen(!open)}
            aria-label="Open navigation"
          >
            <MenuOutlined />
          </Button>
          <span>Workspace</span>
          <b>/</b>
          {pathname.startsWith('/runs') ? 'Report runs' : 'Edition library'}
        </div>
        {children}
      </main>
    </div>
  );
}
