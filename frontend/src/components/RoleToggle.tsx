import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * デモ用: APIログインで社員⇔管理者を切替（課題要件のダミーログインに相当）
 */
const RoleToggle: React.FC = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const switchRole = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (user?.role === 'admin') {
        const u = await login('employee@company.com', 'emp123');
        navigate('/employee/requests', { replace: true });
        void u;
      } else {
        const u = await login('admin@company.com', 'admin123');
        navigate('/admin/requests', { replace: true });
        void u;
      }
    } catch {
      alert('ロール切替に失敗しました。バックエンドが起動しているか確認してください。');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className="role-toggle"
      onClick={switchRole}
      disabled={busy}
      title="デモ用: APIで社員・管理者を切り替え"
    >
      {busy ? '切替中…' : user?.role === 'admin' ? '社員モードへ ←' : '管理者モードへ →'}
    </button>
  );
};

export default RoleToggle;
