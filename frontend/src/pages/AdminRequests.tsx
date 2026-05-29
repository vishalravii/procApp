import React, { useState } from 'react';
import StatsRow from '../components/StatsRow';
import AdminTable from '../components/AdminTable';
import BulkActionBar from '../components/BulkActionBar';
import RequestDetailPanel from '../components/RequestDetailPanel';
import ReviewActionModal from '../components/ReviewActionModal';
import RoleToggle from '../components/RoleToggle';
import { useRequests } from '../hooks/useRequests';
import { useReviewActions } from '../hooks/useReviewActions';

const AdminRequests: React.FC = () => {
  const { requests, loading, error, approveRequest, rejectRequest } = useRequests();
  const { target, openReview, closeReview, confirmReview } = useReviewActions({
    approveRequest,
    rejectRequest,
  });
  const [selectedIds, setSelectedIds] = useState(new Set<string>());
  const [detailId, setDetailId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const filtered = requests.filter((r) => filter === 'all' || r.status === filter);

  const counts = {
    all: requests.length,
    pending: requests.filter((r) => r.status === 'pending').length,
    approved: requests.filter((r) => r.status === 'approved').length,
    rejected: requests.filter((r) => r.status === 'rejected').length,
  };

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = (on: boolean) => {
    setSelectedIds(on ? new Set(filtered.map((r) => r.id)) : new Set());
  };

  const clearSelection = (ids: string[]) => {
    setSelectedIds((s) => {
      const n = new Set(s);
      ids.forEach((id) => n.delete(id));
      return n;
    });
  };

  const startApprove = (id: string) => {
    const req = requests.find((r) => r.id === id);
    openReview('approve', [id], req?.title);
  };

  const startReject = (id: string) => {
    const req = requests.find((r) => r.id === id);
    openReview('reject', [id], req?.title);
  };

  const startBulkApprove = () => {
    openReview('approve', [...selectedIds]);
  };

  const startBulkReject = () => {
    openReview('reject', [...selectedIds]);
  };

  const handleReviewConfirm = async (note: string) => {
    const ids = target?.ids ?? [];
    await confirmReview(note);
    clearSelection(ids);
    if (detailId && ids.includes(detailId)) setDetailId(null);
  };

  if (loading) {
    return <div className="loading-screen">読み込み中…</div>;
  }

  if (error) {
    return (
      <div className="page">
        <div className="login-error" style={{ marginTop: 24 }}>
          APIエラー: {error} — バックエンドが起動しているか確認してください（ポート 5000）。
        </div>
      </div>
    );
  }

  const detail = requests.find((r) => r.id === detailId) || null;

  const filters = [
    { key: 'all' as const, label: `全て (${counts.all})` },
    { key: 'pending' as const, label: `申請中 (${counts.pending})` },
    { key: 'approved' as const, label: `承認済み (${counts.approved})` },
    { key: 'rejected' as const, label: `却下済み (${counts.rejected})` },
  ];

  return (
    <div className="page" style={{ paddingBottom: selectedIds.size ? 72 : 0 }}>
      <RoleToggle />

      <header className="page-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">全件申請管理</h1>
          <p className="page-subtitle">全社員の申請を確認し、承認または却下できます</p>
        </div>
      </header>

      <StatsRow requests={requests} variant="admin" />

      <div className="filter-bar" role="tablist" aria-label="申請フィルター">
        {filters.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            className={`filter-chip ${filter === key ? 'filter-chip--active' : ''}`}
            data-testid={`filter-${key}`}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <AdminTable
        requests={filtered}
        onRequestClick={(r) => setDetailId(r.id)}
        onApprove={startApprove}
        onReject={startReject}
        onToggleSelect={toggle}
        onSelectAll={selectAll}
        selectedIds={selectedIds}
      />

      <BulkActionBar
        selectedIds={selectedIds}
        onApprove={startBulkApprove}
        onReject={startBulkReject}
        onClear={() => setSelectedIds(new Set())}
      />

      <RequestDetailPanel
        isOpen={!!detailId}
        onClose={() => setDetailId(null)}
        request={detail}
        showAdminActions
        onApprove={startApprove}
        onReject={startReject}
      />

      <ReviewActionModal
        isOpen={!!target}
        action={target?.action ?? 'approve'}
        targetCount={target?.ids.length}
        requestTitle={target?.title}
        onConfirm={handleReviewConfirm}
        onClose={closeReview}
      />
    </div>
  );
};

export default AdminRequests;
