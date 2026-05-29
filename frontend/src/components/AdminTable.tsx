import React from 'react';
import { format } from 'date-fns';
import { Request } from '../types/index';
import StatusPill from './StatusPill';
import EmptyState from './EmptyState';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { CATEGORY_LABELS } from '../utils/labels';
import { formatYen } from '../utils/format';

const AdminTable: React.FC<{
  requests: Request[];
  onRequestClick: (request: Request) => void;
  onApprove: (requestId: string) => void;
  onReject: (requestId: string) => void;
  onToggleSelect: (requestId: string) => void;
  selectedIds: Set<string>;
  onSelectAll?: (selected: boolean) => void;
}> = ({
  requests,
  onRequestClick,
  onApprove,
  onReject,
  onToggleSelect,
  selectedIds,
  onSelectAll,
}) => {
  const { users } = useCurrentUser();

  if (!requests.length) {
    return <EmptyState />;
  }

  const allSelected =
    requests.length > 0 && requests.every((r) => selectedIds.has(r.id));

  const getRequester = (requesterId: string) => {
    const u = users.find((x) => x.id === requesterId);
    return u ? { initials: u.initials, name: u.name } : { initials: '??', name: '—' };
  };

  return (
    <div>
      <div className="table-head table-head--admin">
        <span>
          <input
            type="checkbox"
            checked={allSelected}
            onChange={(e) => onSelectAll?.(e.target.checked)}
            style={{ width: 12, height: 12 }}
          />
        </span>
        <span>件名 + 申請者</span>
        <span className="row-amount" style={{ textAlign: 'right' }}>
          金額
        </span>
        <span style={{ textAlign: 'center' }}>カテゴリ</span>
        <span style={{ textAlign: 'center' }}>申請日</span>
        <span style={{ textAlign: 'center' }}>状態</span>
        <span style={{ textAlign: 'center' }}>操作</span>
      </div>

      {requests.map((request) => {
        const requester = getRequester(request.requesterId);
        const isSelected = selectedIds.has(request.id);
        const canAct = request.status === 'pending';

        return (
          <div
            key={request.id}
            className="row-wrap"
            data-testid={`admin-request-row-${request.id}`}
            data-request-title={request.title}
          >
            <div
              className={`table-row table-row--admin ${isSelected ? 'is-selected' : ''}`}
              onClick={() => onRequestClick(request)}
              role="button"
              tabIndex={0}
            >
              <span onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onToggleSelect(request.id)}
                  style={{ width: 12, height: 12 }}
                />
              </span>
              <div className="requester-cell">
                <span className="requester-dot">{requester.initials}</span>
                <div>
                  <div className="row-title">{request.title}</div>
                  <div className="requester-name">{requester.name}</div>
                </div>
              </div>
              <span className="row-amount mono">{formatYen(request.amount)}</span>
              <span style={{ textAlign: 'center' }}>
                <span className="category-pill">{CATEGORY_LABELS[request.category]}</span>
              </span>
              <span className="row-date mono" style={{ textAlign: 'center' }}>
                {format(new Date(request.createdAt), 'MM/dd')}
              </span>
              <span style={{ textAlign: 'center' }}>
                <StatusPill status={request.status} />
              </span>
              <span className="row-actions" onClick={(e) => e.stopPropagation()}>
                {canAct && !isConfirming && (
                  <>
                    <button
                      type="button"
                      className="btn-approve-sm"
                      data-testid={`approve-btn-${request.id}`}
                      onClick={() => onApprove(request.id)}
                    >
                      承認
                    </button>
                    <button
                      type="button"
                      className="btn-reject-sm"
                      data-testid={`reject-btn-${request.id}`}
                      onClick={() => onReject(request.id)}
                    >
                      却下
                    </button>
                  </>
                )}
                {!canAct && <span className="row-date">—</span>}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AdminTable;
