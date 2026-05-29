import React, { useEffect, useState } from 'react';
import { normalizeApproveNote, validateRejectNote } from '../utils/reviewNote';

export type ReviewAction = 'approve' | 'reject';

const ReviewActionModal: React.FC<{
  isOpen: boolean;
  action: ReviewAction;
  targetCount?: number;
  requestTitle?: string;
  onConfirm: (note: string) => void | Promise<void>;
  onClose: () => void;
}> = ({ isOpen, action, targetCount = 1, requestTitle, onConfirm, onClose }) => {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isReject = action === 'reject';
  const title = isReject ? '却下理由の入力' : '承認コメント（任意）';
  const headline =
    targetCount > 1
      ? `${targetCount}件を${isReject ? '却下' : '承認'}`
      : requestTitle
        ? `「${requestTitle}」を${isReject ? '却下' : '承認'}`
        : isReject
          ? '申請を却下'
          : '申請を承認';

  useEffect(() => {
    if (isOpen) {
      setNote('');
      setError('');
      setSubmitting(false);
    }
  }, [isOpen, action]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReject) {
      const rejectError = validateRejectNote(note);
      if (rejectError) {
        setError(rejectError);
        return;
      }
    }
    setSubmitting(true);
    try {
      const payload = isReject ? note.trim() : normalizeApproveNote(note);
      await onConfirm(payload);
      onClose();
    } catch {
      setError('処理に失敗しました。APIの接続を確認してください。');
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal review-modal"
        style={{ width: 480, maxWidth: '92vw' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="review-modal-title"
        aria-modal="true"
        data-testid="review-action-modal"
      >
        <div className="modal-topbar">
          <h2 id="review-modal-title">{title}</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="閉じる"
            disabled={submitting}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ padding: '20px 28px 8px' }}>
            <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>{headline}</p>
            <p style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 16, lineHeight: 1.5 }}>
              {isReject
                ? '申請者に表示される却下理由です。予算・優先度・代替案など、具体的に記載してください。'
                : '承認コメントは任意です。空欄の場合は「承認しました」として記録されます。'}
            </p>

            <label className="field-label" htmlFor="review-note">
              {isReject ? '却下理由' : '承認コメント'}
              {isReject && <span style={{ color: 'var(--danger)' }}> *</span>}
            </label>
            <textarea
              id="review-note"
              data-testid="review-note-input"
              className={`textarea ${error ? 'input-error' : ''}`}
              rows={4}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                isReject
                  ? '例: 今四半期の備品予算を超過しているため、来期に再申請をお願いします。'
                  : '例: 業務上必要と判断し承認します。'
              }
              maxLength={500}
              required={isReject}
              disabled={submitting}
              autoFocus
            />
            <p className="char-counter">{note.length} / 500</p>
            {error && (
              <p className="login-error" style={{ marginTop: 8 }} data-testid="review-note-error">
                {error}
              </p>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-ghost" onClick={onClose} disabled={submitting}>
              キャンセル
            </button>
            <button
              type="submit"
              data-testid="review-modal-submit"
              className={isReject ? 'btn-reject-sm' : 'btn-approve-sm'}
              style={{ padding: '10px 24px', fontSize: 13 }}
              disabled={submitting}
            >
              {submitting ? '処理中…' : isReject ? '却下する' : '承認する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewActionModal;
