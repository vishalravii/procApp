import React from 'react';
import { Plus } from 'lucide-react';

const EmptyState: React.FC<{ onCreate?: () => void }> = ({ onCreate }) => (
  <div className="empty-state">
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect
        x="12"
        y="8"
        width="40"
        height="48"
        rx="4"
        stroke="var(--border2)"
        strokeWidth="1"
        strokeDasharray="4 3"
      />
      <path d="M22 24h20M22 32h14M22 40h18" stroke="var(--border2)" strokeWidth="1" />
    </svg>
    <h3>まだ申請がありません</h3>
    <p>新しい備品申請を作成してください</p>
    {onCreate && (
      <button type="button" className="btn-dark" onClick={onCreate}>
        <Plus size={14} />
        新規申請
      </button>
    )}
  </div>
);

export default EmptyState;
