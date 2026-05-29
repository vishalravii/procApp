import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  FileText,
  Plus,
  Bell,
  Settings,
  LogOut,
} from 'lucide-react';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { useAuth } from '../context/AuthContext';

const Sidebar: React.FC = () => {
  const { currentUser } = useCurrentUser();
  const { logout } = useAuth();
  const location = useLocation();

  const isEmployee = currentUser?.role === 'employee';
  const requestsPath = isEmployee ? '/employee/requests' : '/admin/requests';

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo" aria-hidden="true">
          <span /><span /><span /><span />
        </div>
        <span className="sidebar-wordmark">Procu</span>
      </div>

      <nav className="sidebar-nav">
        <Link
          to={requestsPath}
          className={`nav-item ${isActive(requestsPath) ? 'nav-item--active' : ''}`}
        >
          <FileText strokeWidth={1.75} />
          {isEmployee ? 'マイ申請' : '申請一覧'}
        </Link>
        {isEmployee && (
          <Link
            to="/employee/requests?new=1"
            className="nav-item"
            onClick={(e) => {
              if (location.pathname === '/employee/requests') {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('procu:open-create'));
              }
            }}
          >
            <Plus strokeWidth={1.75} />
            新規申請
          </Link>
        )}
        {!isEmployee && (
          <Link to="/admin/requests" className="nav-item">
            <LayoutGrid strokeWidth={1.75} />
            ダッシュボード
          </Link>
        )}
      </nav>

      <div className="sidebar-divider" />

      <nav className="sidebar-nav">
        <span className="nav-item" style={{ cursor: 'default' }}>
          <Bell strokeWidth={1.75} />
          通知
        </span>
        <span className="nav-item" style={{ cursor: 'default' }}>
          <Settings strokeWidth={1.75} />
          設定
        </span>
        <button type="button" className="nav-item w-full" onClick={logout}>
          <LogOut strokeWidth={1.75} />
          ログアウト
        </button>
      </nav>

      <div className="sidebar-spacer" />

      {currentUser && (
        <div className="sidebar-user">
          <div className="sidebar-avatar">{currentUser.initials}</div>
          <div>
            <p className="sidebar-user-name">{currentUser.name}</p>
            <p className="sidebar-user-role">
              {currentUser.role === 'employee' ? '一般社員' : '管理者'}
            </p>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
