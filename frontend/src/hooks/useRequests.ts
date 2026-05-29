import { useState, useEffect, useCallback } from 'react';
import { Request } from '../types/index';
import { itemsApi } from '../services/api.js';
import { mapItemToRequest } from '../services/mappers';
import { useAuth } from '../context/AuthContext';

export const useRequests = () => {
  const { isAdmin } = useAuth();
  const [requests, setRequestsState] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await itemsApi.list();
      setRequestsState(data.map(mapItemToRequest));
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : '申請データの取得に失敗しました';
      setError(msg);
      setRequestsState([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleAddRequest = async (
    newRequest: Omit<Request, 'id' | 'requesterId' | 'status' | 'createdAt' | 'updatedAt' | 'approvalRoute'>
  ) => {
    const { data } = await itemsApi.create({
      title: newRequest.title,
      amount: newRequest.amount,
      category: newRequest.category,
      priority: newRequest.priority,
      purpose: newRequest.purpose,
    });
    const mapped = mapItemToRequest(data);
    setRequestsState((prev) => [mapped, ...prev]);
    return mapped;
  };

  const approveRequest = async (id: string, reviewNote?: string): Promise<boolean> => {
    if (!isAdmin) return false;
    try {
      const { data } = await itemsApi.approve(id, reviewNote);
      const mapped = mapItemToRequest(data);
      setRequestsState((prev) => prev.map((r) => (r.id === id ? mapped : r)));
      return true;
    } catch {
      return false;
    }
  };

  const rejectRequest = async (id: string, reviewNote?: string): Promise<boolean> => {
    if (!isAdmin) return false;
    try {
      const { data } = await itemsApi.reject(id, reviewNote);
      const mapped = mapItemToRequest(data);
      setRequestsState((prev) => prev.map((r) => (r.id === id ? mapped : r)));
      return true;
    } catch {
      return false;
    }
  };

  return {
    requests,
    loading,
    error,
    addRequest: handleAddRequest,
    approveRequest,
    rejectRequest,
    refresh,
    isAdmin,
  };
};
