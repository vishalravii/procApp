import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, ArrowRight } from 'lucide-react';
import StatsRow from '../components/StatsRow';
import RequestTable from '../components/RequestTable';
import CreateRequestModal from '../components/CreateRequestModal';
import RequestDetailPanel from '../components/RequestDetailPanel';
import { useRequests } from '../hooks/useRequests';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { Request } from '../types/index';

const EmployeeRequests: React.FC = () => {
  const { requests, loading, error, addRequest } = useRequests();
  const { currentUser } = useCurrentUser();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(searchParams.get('new') === '1');

  useEffect(() => {
    const open = () => setModalOpen(true);
    window.addEventListener('procu:open-create', open);
    return () => window.removeEventListener('procu:open-create', open);
  }, []);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // API returns only the signed-in employee's rows; client filter is a safety net.
  const userRequests = currentUser
    ? requests.filter((r) => r.requesterId === currentUser.id)
    : requests;

  const selected = userRequests.find((r) => r.id === selectedId) || null;

  const handleCreate = async (
    data: Omit<Request, 'id' | 'requesterId' | 'status' | 'createdAt' | 'updatedAt' | 'approvalRoute'>
  ) => {
    await addRequest(data);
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

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">マイ申請</h1>
        <button
          type="button"
          className="btn-dark"
          data-testid="new-request-btn"
          onClick={() => setModalOpen(true)}
        >
          <Plus size={14} aria-hidden />
          新規申請
          <ArrowRight size={14} aria-hidden />
        </button>
      </header>

      <StatsRow requests={userRequests} variant="employee" />

      <RequestTable
        requests={userRequests}
        onRequestClick={(r) => setSelectedId(r.id)}
        onCreate={() => setModalOpen(true)}
      />

      <CreateRequestModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />

      <RequestDetailPanel
        isOpen={!!selectedId}
        onClose={() => setSelectedId(null)}
        request={selected}
        showAdminActions={false}
      />
    </div>
  );
};

export default EmployeeRequests;
