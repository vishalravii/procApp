import React from 'react';
import { format } from 'date-fns';
import { Request } from '../types/index';
import StatusPill from './StatusPill';
import EmptyState from './EmptyState';
import { CATEGORY_LABELS } from '../utils/labels';
import { formatYen } from '../utils/format';

const RequestTable: React.FC<{
  requests: Request[];
  onRequestClick: (request: Request) => void;
  onCreate?: () => void;
}> = ({ requests, onRequestClick, onCreate }) => {
  if (!requests.length) {
    return <EmptyState onCreate={onCreate} />;
  }

  return (
    <div>
      <div className="table-head table-head--employee">
        <span>件名</span>
        <span className="row-amount" style={{ textAlign: 'right' }}>
          金額
        </span>
        <span>カテゴリ</span>
        <span>申請日</span>
        <span style={{ textAlign: 'center' }}>状態</span>
      </div>
      {requests.map((request) => (
        <div
          key={request.id}
          data-testid={`request-row-${request.title}`}
          className="table-row table-row--employee"
          onClick={() => onRequestClick(request)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onRequestClick(request)}
        >
          <span className="row-title">{request.title}</span>
          <span className="row-amount mono">{formatYen(request.amount)}</span>
          <span>
            <span className="category-pill">{CATEGORY_LABELS[request.category]}</span>
          </span>
          <span className="row-date mono">
            {format(new Date(request.createdAt), 'yyyy/MM/dd')}
          </span>
          <span style={{ textAlign: 'center' }}>
            <StatusPill status={request.status} />
          </span>
        </div>
      ))}
    </div>
  );
};

export default RequestTable;
