import { Category, Priority } from '../types/index';

export const CATEGORY_LABELS: Record<Category, string> = {
  pc: 'PC・周辺機器',
  furniture: '家具・什器',
  stationery: '文具',
  software: 'ソフトウェア',
  other: 'その他',
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '緊急',
};

export const STATUS_LABELS = {
  pending: '申請中',
  approved: '承認済み',
  rejected: '却下',
} as const;
