import React from 'react';

const BulkActionBar: React.FC<{
  selectedIds: Set<string>;
  onApprove: () => void;
  onReject: () => void;
  onClear: () => void;
}> = ({ selectedIds, onApprove, onReject, onClear }) => {
  const count = selectedIds.size;
  const visible = count > 0;

  return (
    <div className={`bulk-bar ${visible ? 'bulk-bar--visible' : ''}`} data-testid="bulk-action-bar">
      <span className="bulk-bar-count mono">{count}件選択中</span>
      <button type="button" className="bulk-btn-approve" data-testid="bulk-approve" onClick={onApprove}>
        一括承認
      </button>
      <button type="button" className="bulk-btn-reject" data-testid="bulk-reject" onClick={onReject}>
        一括却下
      </button>
      <button
        type="button"
        className="btn-ghost"
        style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
        onClick={onClear}
      >
        選択解除
      </button>
    </div>
  );
};

export default BulkActionBar;
