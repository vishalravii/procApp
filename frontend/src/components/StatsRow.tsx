import React from 'react';
import { Request } from '../types/index';
import { formatYenCompact } from '../utils/format';

const StatsRow: React.FC<{ requests: Request[]; variant?: 'employee' | 'admin' }> = ({
  requests,
  variant = 'employee',
}) => {
  const pending = requests.filter((r) => r.status === 'pending');
  const approved = requests.filter((r) => r.status === 'approved');
  const rejected = requests.filter((r) => r.status === 'rejected');
  const total = requests.reduce((s, r) => s + r.amount, 0);

  if (variant === 'admin') {
    return (
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-num stat-num--amber mono">{pending.length}</div>
          <div className="stat-label">申請中</div>
        </div>
        <div className="stat-card">
          <div className="stat-num stat-num--green mono">{approved.length}</div>
          <div className="stat-label">承認済み</div>
        </div>
        <div className="stat-card">
          <div className="stat-num stat-num--text mono">{rejected.length}</div>
          <div className="stat-label">却下済み</div>
        </div>
      </div>
    );
  }

  return (
    <div className="stat-grid">
      <div className="stat-card">
        <div className="stat-num stat-num--amber mono">{pending.length}</div>
        <div className="stat-label">申請中</div>
      </div>
      <div className="stat-card">
        <div className="stat-num stat-num--green mono">{approved.length}</div>
        <div className="stat-label">承認済み</div>
      </div>
      <div className="stat-card">
        <div className="stat-num stat-num--text mono">{formatYenCompact(total)}</div>
        <div className="stat-label">総申請額</div>
      </div>
    </div>
  );
};

export default StatsRow;
