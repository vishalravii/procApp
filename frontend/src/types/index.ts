export type Status = 'pending' | 'approved' | 'rejected';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type Category = 'pc' | 'furniture' | 'stationery' | 'software' | 'other';
export type Role = 'employee' | 'admin';

export interface User {
  id: string;
  name: string; // e.g. "田中 圭太"
  initials: string; // e.g. "TK"
  role: Role;
  department: string;
}

export interface Request {
  id: string;
  title: string;
  amount: number;
  category: Category;
  priority: Priority;
  purpose: string;
  status: Status;
  requesterId: string;
  createdAt: string; // ISO date
  updatedAt: string;
  approvalRoute: string; // e.g. "直属マネージャー → 経理部長"
  reviewNote?: string; // admin rejection/approval note
}