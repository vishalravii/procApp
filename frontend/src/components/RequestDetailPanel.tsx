import React from 'react';
import { format } from 'date-fns';
import { Request } from '../types/index';
import StatusPill from './StatusPill';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '../utils/labels';
import { formatYen } from '../utils/format';

const RequestDetailPanel: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  request: Request | null;
  showAdminActions?: boolean;
  onApprove?: (requestId: string) => void;
  onReject?: (requestId: string) => void;
}> = ({ isOpen, onClose, request, showAdminActions = false, onApprove, onReject }) => {
  if (!isOpen || !request) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal"
        style={{ width: 520, maxWidth: '92vw' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="detail-title"
        aria-modal="true"
      >
        <div className="modal-topbar">
          <h2>申請詳細</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="閉じる">
            ✕
          </button>
        </div>

        <div style={{ padding: '24px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <h3 id="detail-title" style={{ fontSize: 16, fontWeight: 600, flex: 1 }}>
              {request.title}
            </h3>
            <StatusPill status={request.status} />
          </div>

          <p className="amount-number mono" style={{ fontSize: 36, marginBottom: 20 }}>
            <span className="amount-symbol" style={{ fontSize: 20, marginRight: 4 }}>
              ¥
            </span>
            {formatYen(request.amount)}
          </p>

          <dl
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 16,
              fontSize: 13,
            }}
          >
            <div>
              <dt className="field-label">カテゴリ</dt>
              <dd>{CATEGORY_LABELS[request.category]}</dd>
            </div>
            <div>
              <dt className="field-label">優先度</dt>
              <dd>{PRIORITY_LABELS[request.priority]}</dd>
            </div>
            <div>
              <dt className="field-label">申請日</dt>
              <dd className="mono row-date">
                {format(new Date(request.createdAt), 'yyyy/MM/dd')}
              </dd>
            </div>
            <div>
              <dt className="field-label">承認ルート</dt>
              <dd style={{ fontSize: 12 }}>{request.approvalRoute}</dd>
            </div>
          </dl>

          {request.purpose && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '0.5px solid var(--border)' }}>
              <p className="field-label">備考・目的</p>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--text2)' }}>
                {request.purpose}
              </p>
            </div>
          )}

          {request.reviewNote && (
            <div
              data-testid="review-note-display"
              style={{
                marginTop: 16,
                padding: 12,
                background: 'var(--surface2)',
                borderRadius: 'var(--r)',
                fontSize: 12,
                color: 'var(--text2)',
              }}
            >
              <p className="field-label">
                {request.status === 'rejected' ? '却下理由' : '管理者コメント'}
              </p>
              {request.reviewNote}
            </div>
          )}

          {showAdminActions && request.status === 'pending' && onApprove && onReject && (
            <div
              className="action-btns"
              style={{ marginTop: 24, opacity: 1, justifyContent: 'flex-start' }}
            >
              <button
                type="button"
                className="btn-approve-sm"
                style={{ padding: '8px 20px', fontSize: 12 }}
                data-testid="detail-approve-btn"
                onClick={() => onApprove(request.id)}
              >
                承認
              </button>
              <button
                type="button"
                className="btn-reject-sm"
                style={{ padding: '8px 20px', fontSize: 12 }}
                data-testid="detail-reject-btn"
                onClick={() => onReject(request.id)}
              >
                却下
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestDetailPanel;
