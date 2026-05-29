import React, { useState, useEffect } from 'react';
import { Request, Category, Priority } from '../types/index';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '../utils/labels';
import { formatYen, getApprovalRouteDisplay } from '../utils/format';

type SubmitState = 'idle' | 'loading' | 'success';

const CreateRequestModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    data: Omit<Request, 'id' | 'requesterId' | 'status' | 'createdAt' | 'updatedAt' | 'approvalRoute'>
  ) => void | Promise<void>;
}> = ({ isOpen, onClose, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [purpose, setPurpose] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  const amount = parseInt(amountStr.replace(/\D/g, ''), 10) || 0;
  const route = getApprovalRouteDisplay(amount);

  useEffect(() => {
    if (!isOpen) {
      setTitle('');
      setAmountStr('');
      setCategory('');
      setPriority('medium');
      setPurpose('');
      setErrors({});
      setSubmitState('idle');
    }
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = '件名は必須です';
    if (title.length > 50) e.title = '50文字以内で入力してください';
    if (!amount || amount <= 0) e.amount = '金額を入力してください';
    // カテゴリは任意（基本要件はタイトル＋金額のみ）
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;

    setSubmitState('loading');
    setTimeout(async () => {
      try {
        await onSubmit({
          title: title.trim(),
          amount,
          category: (category || 'other') as Category,
          priority,
          purpose: purpose.trim(),
        });
        setSubmitState('success');
        setTimeout(() => onClose(), 800);
      } catch {
        setSubmitState('idle');
        setErrors({ title: '申請の送信に失敗しました。APIを確認してください。' });
      }
    }, 300);
  };

  if (!isOpen) return null;

  const priorities: Priority[] = ['low', 'medium', 'high', 'urgent'];
  const categories = Object.keys(CATEGORY_LABELS) as Category[];

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-topbar">
          <h2>申請作成</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="閉じる">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div>
              <div className="field">
                <label className="field-label" htmlFor="title">
                  件名
                </label>
                <input
                  id="title"
                  data-testid="create-title"
                  className={`input ${errors.title ? 'input-error' : ''}`}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例: 4Kモニター購入"
                  maxLength={50}
                />
                <p className={`char-counter ${title.length >= 40 ? 'char-counter--warn' : ''}`}>
                  {title.length} / 50
                </p>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="category">
                  カテゴリ
                </label>
                <select
                  id="category"
                  className={`select ${errors.category ? 'input-error' : ''}`}
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                >
                  <option value="">選択してください</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field-label">優先度</label>
                <div className="priority-pills">
                  {priorities.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`priority-pill ${priority === p ? 'priority-pill--selected' : ''}`}
                      onClick={() => setPriority(p)}
                    >
                      {PRIORITY_LABELS[p]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="purpose">
                  備考・目的
                </label>
                <textarea
                  id="purpose"
                  className="textarea"
                  rows={3}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="申請の目的や詳細を入力"
                  maxLength={500}
                />
              </div>
            </div>

            <div>
              <p className="amount-hero-label">申請金額</p>
              <div className="amount-display" key={amount}>
                <span className="amount-symbol">¥</span>
                <span className="amount-number mono">
                  {amount > 0 ? formatYen(amount) : '0'}
                </span>
              </div>
              <div className="field amount-input-wrap">
                <input
                  data-testid="create-amount"
                  className={`input mono ${errors.amount ? 'input-error' : ''}`}
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="85000"
                  inputMode="numeric"
                />
                <p className="amount-hint">税込表示 / 1円単位で入力</p>
              </div>

              <div className="route-card" key={route.route}>
                <p className="route-card-label">承認ルート</p>
                <p className="route-card-text">{route.route}</p>
                <p className={`route-card-hint ${route.warn ? 'route-card-hint--warn' : ''}`}>
                  {route.hint}
                </p>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-ghost" onClick={onClose}>
              キャンセル
            </button>
            <button
              type="submit"
              className="btn-submit"
              data-testid="create-submit"
              disabled={submitState !== 'idle'}
            >
              {submitState === 'loading' && <span className="spinner" />}
              {submitState === 'success' && (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    className="check-path"
                    d="M5 13l4 4L19 7"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {submitState === 'idle' && (
                <>
                  <span>→</span>
                  <span>申請する</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRequestModal;
