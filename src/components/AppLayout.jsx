import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function navFor(user) {
  if (user?.role === 'ADMIN') {
    return [
      { to: '/admin', label: 'Dashboard', end: true },
      { to: '/admin/apartment', label: 'Apartment' },
      { to: '/admin/flats', label: 'Flats' },
      { to: '/admin/parking', label: 'Parking' },
      { to: '/admin/residents', label: 'Residents' },
      { to: '/admin/staff', label: 'Staff' },
      { to: '/admin/service-requests', label: 'Service Requests' },
      { to: '/admin/notices', label: 'Notices' },
      { to: '/admin/visitors', label: 'Visitors' },
    ];
  }

  if (user?.role === 'RESIDENT') {
    const links = [
      { to: '/resident', label: 'Dashboard', end: true },
      { to: '/resident/profile', label: 'My Flat' },
      { to: '/resident/service-requests', label: 'Service Requests' },
      { to: '/resident/notices', label: 'Notices' },
      { to: '/resident/visitors', label: 'Visitors' },
    ];
    return links;
  }

  if (user?.role === 'STAFF') {
    const links = [
      { to: '/staff', label: 'Dashboard', end: true },
      { to: '/staff/profile', label: 'Profile' },
    ];
    if (user.gateSecurity) {
      links.push({ to: '/staff/visitors', label: 'Gate Visitors' });
    } else {
      links.push({ to: '/staff/service-requests', label: 'Assigned Work' });
    }
    links.push({ to: '/staff/notices', label: 'Notices' });
    return links;
  }

  return [];
}

function roleLabel(user) {
  if (user?.role === 'RESIDENT') {
    return user.ownershipType ? `Resident · ${user.ownershipType}` : 'Resident';
  }
  if (user?.role === 'STAFF') {
    return user.gateSecurity ? 'Staff · Gate security' : 'Staff';
  }
  return user?.role || '';
}

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = navFor(user);

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="brand-mark">Blue Horizon</p>
          <p className="brand-sub">Apartment Management</p>
        </div>
        <nav className="side-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <p className="user-chip">{user?.fullName}</p>
          <p className="user-role">{roleLabel(user)}</p>
          <button type="button" className="btn ghost" onClick={onLogout}>Sign out</button>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <h1>Blue Horizon</h1>
          <p>{user?.email}</p>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
