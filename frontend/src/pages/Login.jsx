import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin/requests' : '/employee/requests', {
        replace: true,
      });
    } catch (err) {
      let msg =
        err.response?.data?.message ||
        err.message ||
        'ログインに失敗しました';
      if (err.code === 'ERR_NETWORK' || !err.response) {
        msg =
          'APIサーバーに接続できません。別ターミナルで `npm run dev:api` または `npm run dev` を実行し、http://localhost:5000/health が開くか確認してください。';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <aside className="login-brand">
        <div className="login-brand-inner">
          <div className="sidebar-logo" aria-hidden="true">
            <span /><span /><span /><span />
          </div>
          <h1>Procu</h1>
          <p>
            備品購入申請を、
            <br />
            シンプルに、正確に。
          </p>
        </div>
        <p className="login-brand-footer">© 2025 Procu — Internal Use Only</p>
      </aside>

      <div className="login-form-panel">
        <div className="login-card">
          <h2>ログイン</h2>
          <p className="login-sub">API認証（Express + SQLite）に接続します</p>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="email">
                メールアドレス
              </label>
              <input
                id="email"
                data-testid="login-email"
                type="email"
                autoComplete="email"
                className={`input ${error ? 'input-error' : ''}`}
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="password">
                パスワード
              </label>
              <input
                id="password"
                data-testid="login-password"
                type="password"
                autoComplete="current-password"
                className={`input ${error ? 'input-error' : ''}`}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            {error && <div className="login-error">{error}</div>}

            <button type="submit" className="btn-login" data-testid="login-submit" disabled={loading}>
              {loading ? 'ログイン中…' : 'ログイン →'}
            </button>
          </form>

          <div className="login-demo">
            <p className="login-demo-title">デモアカウント（DBシード済み）</p>
            <div className="login-demo-row">
              <span>一般社員</span>
              <span>employee@company.com / emp123</span>
            </div>
            <div className="login-demo-row">
              <span>管理者</span>
              <span>admin@company.com / admin123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
