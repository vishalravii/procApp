import type { ApiItem, ApiUser } from './api.js';
import { Request, User, Category, Priority } from '../types/index';

const CATEGORIES: Category[] = ['pc', 'furniture', 'stationery', 'software', 'other'];
const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];

export const mapApiUserToUser = (u: ApiUser): User => ({
  id: u.id,
  name: u.name,
  initials: u.initials,
  role: u.role,
  department: u.department,
});

export const mapItemToRequest = (item: ApiItem): Request => ({
  id: item.id,
  title: item.title,
  amount: Number(item.amount),
  category: (CATEGORIES.includes(item.category as Category)
    ? item.category
    : 'other') as Category,
  priority: (PRIORITIES.includes(item.priority as Priority)
    ? item.priority
    : 'medium') as Priority,
  purpose: item.description || '',
  status: item.status,
  requesterId: item.requesterId ?? item.userId,
  createdAt: item.createdAt || item.requestDate,
  updatedAt: item.updatedAt,
  approvalRoute: item.approvalRoute,
  reviewNote: item.reviewNote ?? item.approvalNotes ?? undefined,
});
