import { useCallback, useState } from 'react';
import type { ReviewAction } from '../components/ReviewActionModal';
import { normalizeApproveNote } from '../utils/reviewNote';

export type ReviewTarget = {
  action: ReviewAction;
  ids: string[];
  title?: string;
};

type ReviewHandlers = {
  approveRequest: (id: string, reviewNote?: string) => Promise<boolean>;
  rejectRequest: (id: string, reviewNote?: string) => Promise<boolean>;
};

export function useReviewActions({ approveRequest, rejectRequest }: ReviewHandlers) {
  const [target, setTarget] = useState<ReviewTarget | null>(null);

  const openReview = useCallback((action: ReviewAction, ids: string[], title?: string) => {
    if (ids.length === 0) return;
    setTarget({ action, ids, title });
  }, []);

  const closeReview = useCallback(() => setTarget(null), []);

  const confirmReview = useCallback(
    async (note: string) => {
      if (!target) return;
      const finalNote =
        target.action === 'approve' ? normalizeApproveNote(note) : note.trim();

      for (const id of target.ids) {
        const ok =
          target.action === 'approve'
            ? await approveRequest(id, finalNote)
            : await rejectRequest(id, finalNote);
        if (!ok) {
          throw new Error('review action failed');
        }
      }
      setTarget(null);
    },
    [target, approveRequest, rejectRequest]
  );

  return { target, openReview, closeReview, confirmReview };
}
